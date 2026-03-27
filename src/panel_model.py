"""面板计量模型：扩展 STIRPAT、中介效应、门槛回归与稳健性检验。"""

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import numpy as np
import pandas as pd
import statsmodels.api as sm
from scipy import stats

import config
from src.utils import hausman_test, vif_test

try:
    from linearmodels.panel import PanelOLS, PooledOLS, RandomEffects
except ImportError as e:  # pragma: no cover
    raise ImportError(
        "请安装 linearmodels：pip install linearmodels>=5.3"
    ) from e

# ---------------------------------------------------------------------------
# 常量
# ---------------------------------------------------------------------------

STIRPAT_Y = "ln_co2"
STIRPAT_X = [
    "ln_pop",
    "ln_pgdp",
    "ln_ei",
    "industry_share",
    "urbanization",
    "digital_index",
    "rd_expenditure_yi",
]

MEDIATION_X = "digital_index"


def _prepare_panel(df: pd.DataFrame) -> pd.DataFrame:
    """MultiIndex (province, year)，按索引排序。"""
    d = df.copy()
    if not isinstance(d.index, pd.MultiIndex):
        d = d.set_index(["province", "year"]).sort_index()
    return d


def _year_dummies(df_panel: pd.DataFrame) -> pd.DataFrame:
    years = df_panel.index.get_level_values("year")
    return pd.get_dummies(years, prefix="y", drop_first=True, dtype=float).set_index(
        df_panel.index
    )


def _sobel_test(a: float, se_a: float, b: float, se_b: float) -> dict:
    """Sobel 检验：间接效应 a*b 的标准误与 Z、p 值。"""
    indirect = a * b
    var_indirect = (a**2) * (se_b**2) + (b**2) * (se_a**2)
    if var_indirect <= 0 or not np.isfinite(var_indirect):
        return {"indirect": indirect, "se": np.nan, "z": np.nan, "p_value": np.nan}
    se = float(np.sqrt(var_indirect))
    z = indirect / se if se > 0 else np.nan
    p = 2 * (1 - stats.norm.cdf(abs(z))) if np.isfinite(z) else np.nan
    return {"indirect": indirect, "se": se, "z": z, "p_value": p}


def _fit_two_way_fe(y: pd.Series, x: pd.DataFrame) -> object:
    """个体 + 时间双向固定效应 PanelOLS。"""
    mod = PanelOLS(y, x, entity_effects=True, time_effects=True)
    return mod.fit(cov_type="unadjusted")


def _fit_pooled(y: pd.Series, x: pd.DataFrame) -> object:
    return PooledOLS(y, x).fit(cov_type="unadjusted")


def _fit_re(y: pd.Series, x: pd.DataFrame) -> object:
    """随机效应：个体 RE + 时间以虚拟变量进入外生变量。"""
    return RandomEffects(y, x).fit(cov_type="unadjusted")


def stirpat_model(df: pd.DataFrame) -> dict:
    """
    扩展 STIRPAT：混合 OLS、双向 FE、RE；Hausman 检验（核心解释变量系数对齐）。
    返回 pooled / fe / re 估计结果、Hausman、VIF。
    """
    d = _prepare_panel(df)
    y = d[STIRPAT_Y]
    x_core = d[STIRPAT_X].astype(float)
    yd = _year_dummies(d)
    x_re = pd.concat([x_core, yd], axis=1)

    res_pooled = _fit_pooled(y, x_core)
    res_fe = _fit_two_way_fe(y, x_core)
    res_re = _fit_re(y, x_re)

    fe_p = res_fe.params[STIRPAT_X].values
    re_p = res_re.params[STIRPAT_X].values
    fe_cov = res_fe.cov.loc[STIRPAT_X, STIRPAT_X].values
    re_cov = res_re.cov.loc[STIRPAT_X, STIRPAT_X].values
    haus = hausman_test(fe_p, re_p, fe_cov, re_cov)

    vif_df = vif_test(df[STIRPAT_X].dropna())

    return {
        "pooled": res_pooled,
        "fe": res_fe,
        "re": res_re,
        "hausman": haus,
        "vif": vif_df,
        "y_name": STIRPAT_Y,
        "x_names": list(STIRPAT_X),
    }


def _mediation_path(
    df_panel: pd.DataFrame,
    mediator: str,
    controls_for_a: list,
    controls_for_yc: list,
) -> dict:
    """
    Baron–Kenny 四步，双向 FE；间接效应 Sobel。
    controls_for_a: M ~ X + controls（不含 M）
    controls_for_yc: Y ~ …（可含 M 与其它控制）
    """
    d = df_panel
    y = d[STIRPAT_Y]
    x = d[MEDIATION_X]
    m = d[mediator]

    xa = sm.add_constant(pd.concat([x, d[controls_for_a]], axis=1))
    r_c = _fit_two_way_fe(y, sm.add_constant(pd.concat([x, d[controls_for_yc]], axis=1)))
    r_a = _fit_two_way_fe(m, xa)
    cols_b = [mediator, MEDIATION_X] + [c for c in controls_for_yc if c != mediator]
    xb = sm.add_constant(d[cols_b])
    r_b = _fit_two_way_fe(y, xb)
    cols_cp = [MEDIATION_X, mediator] + controls_for_yc
    xcp = sm.add_constant(d[cols_cp])
    r_cp = _fit_two_way_fe(y, xcp)

    a = float(r_a.params[MEDIATION_X])
    se_a = float(r_a.std_errors[MEDIATION_X])
    b = float(r_b.params[mediator])
    se_b = float(r_b.std_errors[mediator])
    sobel = _sobel_test(a, se_a, b, se_b)

    return {
        "mediator": mediator,
        "eq_total_c": r_c,
        "eq_x_to_m_a": r_a,
        "eq_m_to_y_b": r_b,
        "eq_x_to_y_control_m_c_prime": r_cp,
        "coef_c": float(r_c.params[MEDIATION_X]),
        "coef_a": a,
        "coef_b": b,
        "coef_c_prime": float(r_cp.params[MEDIATION_X]),
        "sobel": sobel,
    }


def mediation_analysis(df: pd.DataFrame) -> dict:
    """
    三条中介路径（双向 FE）：
    digital_index → industry_share → ln_co2
    digital_index → rd_expenditure_yi → ln_co2
    digital_index → energy_intensity → ln_co2
    """
    d = _prepare_panel(df)

    base_a_ind = ["ln_pop", "ln_pgdp", "ln_ei", "urbanization", "rd_expenditure_yi"]
    base_a_rd = ["ln_pop", "ln_pgdp", "ln_ei", "urbanization", "industry_share"]
    base_a_ei = ["ln_pop", "ln_pgdp", "urbanization", "industry_share", "rd_expenditure_yi"]

    base_y_ind = ["ln_pop", "ln_pgdp", "ln_ei", "urbanization", "rd_expenditure_yi"]
    base_y_rd = ["ln_pop", "ln_pgdp", "ln_ei", "urbanization", "industry_share"]
    base_y_ei = ["ln_pop", "ln_pgdp", "urbanization", "industry_share", "rd_expenditure_yi"]

    out = {
        "industry_share": _mediation_path(
            d, "industry_share", base_a_ind, base_y_ind
        ),
        "rd_expenditure_yi": _mediation_path(d, "rd_expenditure_yi", base_a_rd, base_y_rd),
        "energy_intensity": _mediation_path(
            d, "energy_intensity", base_a_ei, base_y_ei
        ),
    }
    return out


def _rss_two_way_fe(sub: pd.DataFrame, dep: str, indep: list) -> float:
    if len(sub) < len(indep) + 10:
        return np.inf
    d = _prepare_panel(sub)
    y = d[dep]
    x = sm.add_constant(d[indep].astype(float))
    try:
        r = _fit_two_way_fe(y, x)
        return float(np.sum(np.asarray(r.resids) ** 2))
    except Exception:
        return np.inf


def threshold_regression(
    df: pd.DataFrame,
    threshold_var: str = "digital_index",
    dep_var: str = "ln_co2",
    indep_vars: list | None = None,
    n_bootstrap: int = 200,
    n_grid: int = 100,
    random_state: int | None = None,
) -> dict:
    """
    单门槛：在 threshold_var 的 10%–90% 分位网格上最小化分段样本 RSS（双向 FE）。
    Bootstrap：按省份聚类有放回抽样，重复门槛搜索，得到 LR 的经验 p 值（简化版）。
    """
    rng = np.random.default_rng(
        random_state if random_state is not None else config.RANDOM_SEED
    )
    if indep_vars is None:
        indep_vars = [
            c
            for c in STIRPAT_X
            if c not in (threshold_var, dep_var) and c != STIRPAT_Y
        ]
        if threshold_var in STIRPAT_X and threshold_var not in indep_vars:
            pass
    work = df.dropna(subset=[dep_var, threshold_var] + indep_vars).copy()

    q_lo, q_hi = work[threshold_var].quantile([0.10, 0.90])
    gammas = np.linspace(q_lo, q_hi, n_grid)

    def total_rss(gamma: float) -> float:
        low = work[work[threshold_var] <= gamma]
        high = work[work[threshold_var] > gamma]
        return _rss_two_way_fe(low, dep_var, indep_vars) + _rss_two_way_fe(
            high, dep_var, indep_vars
        )

    rss_linear = _rss_two_way_fe(work, dep_var, indep_vars)
    rss_list = [total_rss(g) for g in gammas]
    idx_star = int(np.argmin(rss_list))
    gamma_star = float(gammas[idx_star])
    rss_star = float(rss_list[idx_star])

    low_f = work[work[threshold_var] <= gamma_star]
    high_f = work[work[threshold_var] > gamma_star]
    d_low = _prepare_panel(low_f)
    d_high = _prepare_panel(high_f)
    xn = indep_vars
    fit_low = _fit_two_way_fe(
        d_low[dep_var], sm.add_constant(d_low[xn].astype(float))
    )
    fit_high = _fit_two_way_fe(
        d_high[dep_var], sm.add_constant(d_high[xn].astype(float))
    )

    n = len(work)
    k = len(xn) + 1
    df1 = k
    df2 = max(n - 4 * k, 1)
    rss_diff = rss_linear - rss_star
    f_stat = (rss_diff / df1) / (rss_star / df2) if rss_star > 0 else np.nan

    # 简化 Bootstrap：聚类重抽样下重复 F（或 RSS 改善）
    provinces = work["province"].unique()
    n_p = len(provinces)
    f_boot = []
    for _ in range(n_bootstrap):
        samp_p = rng.choice(provinces, size=n_p, replace=True)
        parts = [work[work["province"] == p] for p in samp_p]
        boot_df = pd.concat(parts, ignore_index=True)
        q1, q2 = boot_df[threshold_var].quantile([0.10, 0.90])
        if not np.isfinite(q1) or not np.isfinite(q2) or q2 <= q1:
            continue
        gs = np.linspace(q1, q2, n_grid)
        rl = _rss_two_way_fe(boot_df, dep_var, indep_vars)
        rs = min(total_rss(g) for g in gs) if len(boot_df) > 20 else np.inf
        rd = rl - rs
        fb = (rd / df1) / (rs / df2) if rs > 0 and np.isfinite(rs) else np.nan
        if np.isfinite(fb):
            f_boot.append(fb)

    p_boot = (
        (1 + sum(np.asarray(f_boot) >= f_stat)) / (len(f_boot) + 1)
        if f_boot and np.isfinite(f_stat)
        else np.nan
    )
    p_f = 1 - stats.f.cdf(f_stat, df1, df2) if np.isfinite(f_stat) else np.nan

    return {
        "threshold_var": threshold_var,
        "dep_var": dep_var,
        "indep_vars": list(indep_vars),
        "gamma": gamma_star,
        "rss_linear": rss_linear,
        "rss_threshold": rss_star,
        "n_low": len(low_f),
        "n_high": len(high_f),
        "coef_low": fit_low.params,
        "coef_high": fit_high.params,
        "f_stat": float(f_stat) if np.isfinite(f_stat) else np.nan,
        "p_value_f": float(p_f),
        "p_value_bootstrap": float(p_boot),
        "n_bootstrap_effective": len(f_boot),
        "df1": df1,
        "df2": df2,
    }


def robustness_checks(df: pd.DataFrame) -> dict:
    """
    稳健性：人均碳排放对数；2005–2022 子样本；增加 so2_emission、carbon_trade_pilot。
    返回各设定下双向 FE 的简要系数表。
    """
    d0 = df.copy()
    if "ln_co2_pc" not in d0.columns:
        d0["ln_co2_pc"] = np.log(d0["co2_pc"].clip(lower=1e-6))

    def fe_table(res, label: str) -> pd.Series:
        s = res.params.copy()
        s.name = label
        return s

    rows = []
    base = _prepare_panel(d0)
    y_b = base[STIRPAT_Y]
    x_b = sm.add_constant(base[STIRPAT_X].astype(float))
    r_base = _fit_two_way_fe(y_b, x_b)
    rows.append(fe_table(r_base, "baseline_ln_co2"))

    x_pc = STIRPAT_X.copy()
    y_pc = base["ln_co2_pc"]
    x_pc_df = sm.add_constant(base[x_pc].astype(float))
    r_pc = _fit_two_way_fe(y_pc, x_pc_df)
    rows.append(fe_table(r_pc, "dep_ln_co2_pc"))

    sub = d0[(d0["year"] >= 2005) & (d0["year"] <= 2022)]
    ps = _prepare_panel(sub)
    y_s = ps[STIRPAT_Y]
    x_s = sm.add_constant(ps[STIRPAT_X].astype(float))
    r_sub = _fit_two_way_fe(y_s, x_s)
    rows.append(fe_table(r_sub, "years_2005_2022"))

    extra = ["so2_emission", "carbon_trade_pilot"]
    x_ext_cols = STIRPAT_X + extra
    y_e = base[STIRPAT_Y]
    x_e = sm.add_constant(base[x_ext_cols].astype(float))
    r_ext = _fit_two_way_fe(y_e, x_e)
    rows.append(fe_table(r_ext, "extra_controls"))

    # 对齐为宽表：列为变量，行为情景
    all_idx = sorted(set().union(*[r.index for r in rows]))
    comp = pd.DataFrame({r.name: r.reindex(all_idx) for r in rows}).T

    return {
        "comparison_table": comp,
        "models": {
            "baseline_ln_co2": r_base,
            "dep_ln_co2_pc": r_pc,
            "years_2005_2022": r_sub,
            "extra_controls": r_ext,
        },
    }


def run_panel_analysis(df: pd.DataFrame) -> dict:
    """整合：STIRPAT、中介、门槛、稳健性。"""
    return {
        "stirpat": stirpat_model(df),
        "mediation": mediation_analysis(df),
        "threshold": threshold_regression(df),
        "robustness": robustness_checks(df),
    }


if __name__ == "__main__":
    csv_path = config.DATA_PROCESSED / "panel_data.csv"
    if not csv_path.exists():
        print(f"未找到 {csv_path}，请先运行 src/data_collection.py 生成数据。")
        sys.exit(1)

    panel = pd.read_csv(csv_path, encoding="utf-8-sig")
    print("数据形状:", panel.shape)

    s = stirpat_model(panel)
    print("\n=== STIRPAT Hausman ===")
    print(s["hausman"])
    print("\n=== VIF (前 5 行) ===")
    print(s["vif"].head())

    m = mediation_analysis(panel)
    print("\n=== 中介：industry_share 路径 Sobel ===")
    print(m["industry_share"]["sobel"])

    t = threshold_regression(panel, n_bootstrap=50)
    print("\n=== 门槛 ===")
    print(
        "gamma:",
        t["gamma"],
        "F:",
        t["f_stat"],
        "p_boot:",
        t["p_value_bootstrap"],
    )

    r = robustness_checks(panel)
    print("\n=== 稳健性对比表（节选） ===")
    print(r["comparison_table"].iloc[:, :6].round(4))

    full = run_panel_analysis(panel)
    print("\nrun_panel_analysis 键:", list(full.keys()))
