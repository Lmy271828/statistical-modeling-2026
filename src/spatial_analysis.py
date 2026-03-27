"""
空间统计与计量分析：Queen 权重、LM 检验、空间杜宾模型（2SLS 近似）与效应分解。
"""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import numpy as np
import pandas as pd
from scipy import stats
import statsmodels.api as sm

import config


def load_spatial_weights(path=None) -> np.ndarray:
    """
    从 CSV 加载 Queen 空间权重矩阵，按 config.PROVINCES 顺序对齐，返回 N×N 数组。
    """
    p = path or (config.DATA_SPATIAL / "queen_weights.csv")
    df = pd.read_csv(p, index_col=0, encoding="utf-8-sig")
    df.index = df.index.astype(str).str.strip()
    df.columns = df.columns.astype(str).str.strip()
    cols = list(df.columns)
    for prov in config.PROVINCES:
        if prov not in cols:
            raise ValueError(f"权重矩阵缺少省份列: {prov}")
    sub = df.loc[config.PROVINCES, config.PROVINCES]
    return sub.values.astype(np.float64)


def _kron_panel_W(W: np.ndarray, T: int) -> np.ndarray:
    """面板下 I_T ⊗ W（观测按时间优先：先同年各省，再下一年）。"""
    n = W.shape[0]
    if T * n > 8000:
        # 稀疏情形可优化；当前规模直接用 Kronecker
        pass
    return np.kron(np.eye(T, dtype=np.float64), W)


def _apply_W_to_panel(vec: np.ndarray, W: np.ndarray, n: int, T: int) -> np.ndarray:
    """vec 长度 n*T，时间优先堆叠，返回 W* vec。"""
    V = vec.reshape(T, n)
    out = np.empty_like(V)
    for t in range(T):
        out[t] = W @ V[t]
    return out.reshape(-1)


def _trace_Wp_terms(W: np.ndarray, T: int) -> tuple[float, float]:
    """
    T1 = tr(W'W + W^2)（截面）；面板 W* = I_T⊗W 时 tr(W*'W*+W*^2) = T*T1。
    t_co = tr((W'+W)W) = tr(W'W+W^2) = T1（与 T1 在实矩阵下一致）。
    """
    t1 = np.trace(W.T @ W + W @ W)
    t_panel = T * t1
    return t1, t_panel


def _lm_diag_cache(
    y: np.ndarray,
    X: np.ndarray,
    Wp: np.ndarray,
) -> dict:
    """Anselin et al. (1996) LM 检验所需量（与 PySAL spreg 中 spDcache 一致）。"""
    n = X.shape[0]
    XtX_inv = np.linalg.inv(X.T @ X)
    beta = XtX_inv @ (X.T @ y)
    predy = X @ beta
    e = y - predy
    sig2n = (e @ e) / n
    utwuDs = (e @ (Wp @ e)) / sig2n
    utwyDs = (e @ (Wp @ y)) / sig2n
    wxb = Wp @ predy
    wxb2 = wxb @ wxb
    xwxb = X.T @ wxb
    t_tr = np.trace((Wp.T + Wp) @ Wp)
    num1 = wxb2 - float(xwxb.T @ XtX_inv @ xwxb)
    num = num1 + t_tr * sig2n
    den = n * sig2n
    j = num / den
    return {
        "n": n,
        "sig2n": sig2n,
        "utwuDs": float(utwuDs),
        "utwyDs": float(utwyDs),
        "t": float(t_tr),
        "j": float(j),
    }


def lm_spatial_tests(
    y: np.ndarray,
    X: np.ndarray,
    W: np.ndarray,
) -> dict:
    """
    基于 OLS 残差的空间模型选择 LM 检验（含 Robust 形式，Anselin et al. 1996）。

    若 n = N·T（N 为 W 阶数），则自动使用 W* = I_T ⊗ W，且观测须为时间优先排序
    （与 run_spatial_analysis / spatial_durbin_model 中一致）。

    简化 LM（用户给定形式）：
    - LM_lag ≈ (e'Wy)^2 / (σ² · tr(W*'W*+W*²))，σ²=e'e/n
    - LM_error ≈ (e'We)^2 / (σ² · tr(W*'W*+W*²))

    Robust LM 采用与 spreg 相同的式 (8)(12)。
    """
    y = np.asarray(y, dtype=np.float64).ravel()
    X = np.asarray(X, dtype=np.float64)
    if X.ndim == 1:
        X = X.reshape(-1, 1)
    n, N = y.shape[0], W.shape[0]
    if W.shape[0] != W.shape[1]:
        raise ValueError("W 须为方阵")
    if n % N != 0:
        raise ValueError(f"样本量 n={n} 不能按空间单元数 N={N} 整除，无法构造面板 W*")
    T = n // N
    Wp = _kron_panel_W(W, T) if T > 1 else W.astype(np.float64)

    cache = _lm_diag_cache(y, X, Wp)
    t_tr = cache["t"]
    j = cache["j"]
    utwu = cache["utwuDs"]
    utwy = cache["utwyDs"]
    n_obs = cache["n"]
    sig2 = cache["sig2n"]

    t1_panel = t_tr
    XtX_inv = np.linalg.inv(X.T @ X)
    beta_ols = XtX_inv @ (X.T @ y)
    e = y - X @ beta_ols
    Wy = Wp @ y
    We = Wp @ e
    lm_lag_user = float((e @ Wy) ** 2 / (sig2 * t1_panel))
    lm_err_user = float((e @ We) ** 2 / (sig2 * t1_panel))

    lm_lag_ans = utwy**2 / (n_obs * j)
    lm_err_ans = utwu**2 / t_tr
    nj = n_obs * j
    rlm_err = (utwu - (t_tr * utwy) / nj) ** 2 / (t_tr * (1.0 - (t_tr / nj)))
    rlm_lag = (utwy - utwu) ** 2 / (nj - t_tr)

    p_lag = float(stats.chi2.sf(lm_lag_ans, 1))
    p_err = float(stats.chi2.sf(lm_err_ans, 1))
    p_rlag = float(stats.chi2.sf(rlm_lag, 1))
    p_rerr = float(stats.chi2.sf(rlm_err, 1))
    p_lag_u = float(stats.chi2.sf(lm_lag_user, 1))
    p_err_u = float(stats.chi2.sf(lm_err_user, 1))

    return {
        "LM_lag": lm_lag_ans,
        "LM_lag_pvalue": p_lag,
        "LM_error": lm_err_ans,
        "LM_error_pvalue": p_err,
        "Robust_LM_lag": float(rlm_lag),
        "Robust_LM_lag_pvalue": p_rlag,
        "Robust_LM_error": float(rlm_err),
        "Robust_LM_error_pvalue": p_rerr,
        "LM_lag_simplified": lm_lag_user,
        "LM_lag_simplified_pvalue": p_lag_u,
        "LM_error_simplified": lm_err_user,
        "LM_error_simplified_pvalue": p_err_u,
        "T1_trace": float(np.trace(W.T @ W + W @ W)),
        "T_panel": int(T),
        "n": int(n_obs),
        "sigma2": float(sig2),
    }


def _within_transform_panel(
    df: pd.DataFrame,
    cols: list[str],
    province_col: str,
) -> pd.DataFrame:
    """按省份对指定列做组内离差。"""
    out = df.copy()
    for c in cols:
        mu = out.groupby(province_col)[c].transform("mean")
        out[c] = out[c] - mu
    return out


def _panel_sort(df: pd.DataFrame, province_col: str, year_col: str) -> pd.DataFrame:
    """时间优先，且各省顺序与 config.PROVINCES 一致，保证与 W 行/列对齐。"""
    pord = df[province_col].map({p: i for i, p in enumerate(config.PROVINCES)})
    return (
        df.assign(_pord=pord)
        .sort_values([year_col, "_pord"], kind="mergesort")
        .drop(columns=["_pord"])
        .reset_index(drop=True)
    )


def spatial_durbin_model(
    df: pd.DataFrame,
    y_col: str,
    x_cols: list[str],
    W: np.ndarray,
    fixed_effects: str = "twoway",
    province_col: str = "province",
    year_col: str = "year",
) -> dict:
    """
    空间杜宾模型（SDM）的 IV/2SLS 近似：Wy 以 WX 等外生项为工具变量；
    个体 FE：组内离差；时间 FE：年份虚拟变量（剔除基准年）。

    因变量与解释变量均先对省份做 within，再构造 Wy、WX（在离差后的水平上按年施加 W）。
    """
    if fixed_effects not in ("twoway", "none", "individual", "time"):
        raise ValueError("fixed_effects 应为 'twoway'|'none'|'individual'|'time'")

    d = _panel_sort(df[[province_col, year_col, y_col] + x_cols].dropna(), province_col, year_col)
    provinces = d[province_col].values
    years = d[year_col].values
    prov_index = {p: i for i, p in enumerate(config.PROVINCES)}
    for p in np.unique(provinces):
        if p not in prov_index:
            raise ValueError(f"未知省份标签: {p}")

    n = W.shape[0]
    year_list = sorted(d[year_col].unique())
    T = len(year_list)
    year_to_t = {yr: t for t, yr in enumerate(year_list)}
    if len(d) != n * T:
        raise ValueError(f"平衡面板要求 n·T={n * T} 行，当前 {len(d)}")

    y_raw = d[y_col].values.astype(np.float64)
    X_raw = d[x_cols].values.astype(np.float64)
    # 索引：时间优先
    y_stack = y_raw.reshape(T, n)
    X_stack = X_raw.reshape(T, n, len(x_cols))

    def lag_spatial(arr_2d: np.ndarray) -> np.ndarray:
        """arr_2d (T,n)，对每一行施加 W。"""
        out = np.empty_like(arr_2d)
        for t in range(T):
            out[t] = W @ arr_2d[t]
        return out

    y_dm = y_stack.copy()
    X_dm = X_stack.copy()
    if fixed_effects in ("twoway", "individual"):
        for j in range(n):
            y_dm[:, j] -= y_stack[:, j].mean()
        for k in range(len(x_cols)):
            for j in range(n):
                X_dm[:, j, k] -= X_stack[:, j, k].mean()

    y_v = y_dm.reshape(-1)
    X_v = X_dm.reshape(T * n, len(x_cols))
    Wy_v = lag_spatial(y_dm).reshape(-1)
    WX_v = np.column_stack(
        [lag_spatial(X_dm[:, :, k]).reshape(-1) for k in range(len(x_cols))]
    )

    year_dummies = None
    if fixed_effects in ("twoway", "time"):
        D = np.zeros((T * n, T - 1), dtype=np.float64)
        base_yr = year_list[0]
        for col, yr in enumerate(year_list[1:]):
            mask = years == yr
            D[mask, col] = 1.0
        year_dummies = D

    def build_Z():
        parts = [X_v, WX_v]
        if year_dummies is not None:
            parts.append(year_dummies)
        return np.column_stack(parts)

    Z = build_Z()
    Z = sm.add_constant(Z, has_constant="add")

    # 第一阶段：Wy ~ Z
    fs = sm.OLS(Wy_v, Z).fit()
    Wy_hat = fs.fittedvalues

    # 第二阶段：y ~ Wy_hat + X + WX + 时间 FE
    X2_parts = [Wy_hat, X_v, WX_v]
    if year_dummies is not None:
        X2_parts.append(year_dummies)
    X2 = np.column_stack(X2_parts)
    X2 = sm.add_constant(X2, has_constant="add")
    col_names = (
        ["const", "Wy"]
        + list(x_cols)
        + [f"W_{c}" for c in x_cols]
        + ([f"year_{yr}" for yr in year_list[1:]] if year_dummies is not None else [])
    )
    ss = sm.OLS(y_v, X2).fit()
    rho = float(ss.params[1])
    params_arr = np.asarray(ss.params).ravel()
    beta = params_arr[2 : 2 + len(x_cols)]
    theta = params_arr[2 + len(x_cols) : 2 + 2 * len(x_cols)]

    eff = compute_effects_decomposition(
        np.asarray(beta, dtype=np.float64),
        np.asarray(theta, dtype=np.float64),
        rho,
        W,
        x_names=list(x_cols),
    )

    _p = np.asarray(ss.params).ravel()
    _se = np.asarray(ss.bse).ravel()
    _tv = np.asarray(ss.tvalues).ravel()
    _pv = np.asarray(ss.pvalues).ravel()

    coef_table = pd.DataFrame(
        {
            "variable": col_names,
            "coef": _p,
            "std_error": _se,
            "t": _tv,
            "pvalue": _pv,
        }
    )

    return {
        "coefficients": dict(zip(col_names, _p)),
        "std_errors": dict(zip(col_names, _se)),
        "p_values": dict(zip(col_names, _pv)),
        "r_squared": float(ss.rsquared),
        "r_squared_adj": float(ss.rsquared_adj),
        "rho": rho,
        "direct_effects": eff["direct_effects"],
        "indirect_effects": eff["indirect_effects"],
        "total_effects": eff["total_effects"],
        "coef_table": coef_table,
        "results_second_stage": ss,
        "results_first_stage": fs,
        "fitted_values": ss.fittedvalues,
        "residuals": ss.resid,
    }


def compute_effects_decomposition(
    beta: np.ndarray,
    theta: np.ndarray,
    rho: float,
    W: np.ndarray,
    x_names: list[str] | None = None,
) -> dict:
    """
    LeSage & Pace 型效应分解：S = (I - ρW)^{-1}(β_k I + θ_k W)，
    直接效应 mean(diag(S)) = tr(S)/N，间接效应 mean(行和) - 直接，总效应为二者之和。
    """
    beta = np.asarray(beta, dtype=np.float64).ravel()
    theta = np.asarray(theta, dtype=np.float64).ravel()
    if beta.shape != theta.shape:
        raise ValueError("beta 与 theta 长度须一致")
    names = x_names if x_names is not None else [f"x{i}" for i in range(len(beta))]
    if len(names) != len(beta):
        raise ValueError("x_names 长度须与 beta 一致")
    N = W.shape[0]
    I = np.eye(N, dtype=np.float64)
    inv_term = np.linalg.inv(I - rho * W)
    rows = []
    for k, (bk, tk) in enumerate(zip(beta, theta)):
        S = inv_term @ (bk * I + tk * W)
        direct = float(np.trace(S) / N)
        row_sum_mean = float(S.sum(axis=1).mean())
        indirect = row_sum_mean - direct
        total = direct + indirect
        rows.append(
            {
                "variable": names[k],
                "direct": direct,
                "indirect": indirect,
                "total": total,
            }
        )
    direct_df = pd.DataFrame(rows)
    direct_df = direct_df[["variable", "direct", "indirect", "total"]]
    return {
        "direct_effects": direct_df[["variable", "direct"]].copy(),
        "indirect_effects": direct_df[["variable", "indirect"]].copy(),
        "total_effects": direct_df[["variable", "total"]].copy(),
        "detail": direct_df,
    }


def run_spatial_analysis(
    df: pd.DataFrame,
    y_col: str = "ln_co2",
    x_cols: list[str] | None = None,
) -> dict:
    """
    读取权重、准备平衡面板，依次运行 LM 检验与 SDM（twoway FE）。
    """
    if x_cols is None:
        x_cols = ["ln_pgdp", "ln_ei", "urbanization", "industry_share"]

    W = load_spatial_weights()
    d = _panel_sort(
        df[["province", "year", y_col] + x_cols].dropna(),
        "province",
        "year",
    )
    need = set(config.PROVINCES)
    d = d[d["province"].isin(need)]

    cols_tr = [y_col] + x_cols
    if "twoway" or True:
        d_w = _within_transform_panel(d, cols_tr, "province")
    year_list = sorted(d_w["year"].unique())
    T = len(year_list)
    n = len(config.PROVINCES)
    if len(d_w) != n * T:
        d_w = d_w[d_w.groupby("province")["year"].transform("count") == T]
        d_w = _panel_sort(d_w, "province", "year")
    if len(d_w) != n * T:
        raise ValueError(
            f"需要平衡面板（{n} 省 × {T} 年 = {n * T} 行），当前 {len(d_w)} 行"
        )

    y = d_w[y_col].values.astype(np.float64)
    X_mat = d_w[x_cols].values.astype(np.float64)
    X_mat = sm.add_constant(X_mat, has_constant="add")

    lm = lm_spatial_tests(y, X_mat, W)
    sdm = spatial_durbin_model(d_w, y_col, x_cols, W, fixed_effects="twoway")

    return {
        "weights_shape": W.shape,
        "lm_tests": lm,
        "sdm": sdm,
        "y_col": y_col,
        "x_cols": x_cols,
        "n_obs": len(y),
        "n_provinces": n,
        "n_years": T,
    }


if __name__ == "__main__":
    path = config.DATA_PROCESSED / "panel_data.csv"
    panel = pd.read_csv(path, encoding="utf-8-sig")
    out = run_spatial_analysis(panel)
    print("LM 检验:")
    for k in [
        "LM_lag",
        "LM_lag_pvalue",
        "LM_error",
        "LM_error_pvalue",
        "Robust_LM_lag",
        "Robust_LM_lag_pvalue",
        "Robust_LM_error",
        "Robust_LM_error_pvalue",
    ]:
        print(f"  {k}: {out['lm_tests'][k]}")
    print("\nSDM rho:", out["sdm"]["rho"], "R2:", out["sdm"]["r_squared"])
    print("\n系数表（前 8 行）:")
    print(out["sdm"]["coef_table"].head(8).to_string(index=False))
    print("\n效应分解 detail:")
    print(out["sdm"]["direct_effects"].merge(out["sdm"]["indirect_effects"], on="variable").merge(out["sdm"]["total_effects"], on="variable"))
