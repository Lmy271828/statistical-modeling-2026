"""探索性数据分析：省域碳排放面板数据"""

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import numpy as np
import pandas as pd
from scipy.stats import gaussian_kde

import config
from src.utils import dagum_gini_decomposition, build_queen_weights

# 碳排放主变量及 EDA 常用数值列
VALUE_COL = "co2"
KEY_NUMERIC_COLS = [
    "co2",
    "gdp",
    "population",
    "pgdp",
    "co2_pc",
    "co2_intensity",
    "energy_intensity",
    "coal_consumption",
    "electricity_consumption",
    "urbanization",
    "industry_share",
    "service_share",
    "digital_index",
    "rd_expenditure_yi",
    "so2_emission",
    "fiscal_revenue",
    "tech_market_turnover",
]


def _numeric_columns(df: pd.DataFrame) -> list:
    cols = [c for c in df.columns if c in KEY_NUMERIC_COLS and pd.api.types.is_numeric_dtype(df[c])]
    if VALUE_COL in df.columns and VALUE_COL not in cols and pd.api.types.is_numeric_dtype(df[VALUE_COL]):
        cols = [VALUE_COL] + [c for c in cols if c != VALUE_COL]
    return cols if cols else list(df.select_dtypes(include=[np.number]).columns)


def descriptive_stats(df: pd.DataFrame) -> pd.DataFrame:
    """
    按区域分组的描述性统计：均值、标准差、最小值、最大值、中位数。
    """
    num_cols = _numeric_columns(df)
    if "region" not in df.columns:
        raise ValueError("数据框需包含 region 列")
    agg = df.groupby("region", observed=True)[num_cols].agg(["mean", "std", "min", "max", "median"])
    agg.columns = [f"{var}_{stat}" for var, stat in agg.columns]
    return agg.reset_index()


def time_trend_analysis(df: pd.DataFrame, value_col: str = VALUE_COL) -> pd.DataFrame:
    """
    全国及四大区域碳排放总量时间趋势（按年汇总）。
    """
    if value_col not in df.columns:
        raise ValueError(f"缺少列 {value_col}")
    national = df.groupby("year", observed=True)[value_col].sum().reset_index()
    national = national.rename(columns={value_col: "全国"})
    by_region = df.pivot_table(
        index="year",
        columns="region",
        values=value_col,
        aggfunc="sum",
        observed=True,
    ).reset_index()
    out = national.merge(by_region, on="year", how="left")
    for r in config.REGIONS:
        if r not in out.columns:
            out[r] = np.nan
    col_order = ["year", "全国"] + list(config.REGIONS.keys())
    return out[[c for c in col_order if c in out.columns]]


def dagum_gini_analysis(df: pd.DataFrame, value_col: str = VALUE_COL) -> pd.DataFrame:
    """按四大区域对碳排放进行 Dagum 基尼分解（逐年）。"""
    if "region" not in df.columns or "year" not in df.columns:
        raise ValueError("数据框需包含 region、year 列")
    return dagum_gini_decomposition(df, value_col, "region", "year")


def kernel_density_analysis(
    df: pd.DataFrame,
    years_select=None,
    value_col: str = VALUE_COL,
    n_points: int = 200,
) -> dict:
    """
    对选定年份的碳排放做核密度估计，返回 {年份: {'x': ndarray, 'y': ndarray}}。
    """
    if years_select is None:
        years_select = [config.YEAR_START, config.YEARS[len(config.YEARS) // 2], config.YEAR_END]
    years_select = sorted(set(int(y) for y in years_select))
    result = {}
    for y in years_select:
        vals = df.loc[df["year"] == y, value_col].dropna().astype(float).values
        if len(vals) < 2:
            result[str(y)] = {"x": np.array([]), "y": np.array([])}
            continue
        kde = gaussian_kde(vals)
        lo, hi = float(vals.min()), float(vals.max())
        span = hi - lo
        pad = span * 0.15 if span > 0 else 1.0
        xs = np.linspace(lo - pad, hi + pad, n_points)
        ys = kde(xs)
        result[str(y)] = {"x": xs, "y": ys}
    return result


def _morans_I_global(z: np.ndarray, W: np.ndarray) -> float:
    """I = (N/S0) * (z' W z) / (z' z)，z 为标准化向量。"""
    n = len(z)
    S0 = float(W.sum())
    if S0 == 0 or n == 0:
        return float("nan")
    ztz = float(z @ z)
    if ztz == 0:
        return float("nan")
    zwz = float(z @ W @ z)
    return (n / S0) * (zwz / ztz)


def _moran_global_perm_pvalue(z: np.ndarray, W: np.ndarray, observed_I: float, n_perm: int = 499, seed=None) -> float:
    """随机置换检验（双尾近似）：打乱 z 与空间位置的对应关系。"""
    if np.isnan(observed_I):
        return float("nan")
    rng = np.random.default_rng(seed)
    extreme = 0
    for _ in range(n_perm):
        zp = rng.permutation(z)
        ip = _morans_I_global(zp, W)
        if not np.isnan(ip) and abs(ip) >= abs(observed_I):
            extreme += 1
    return (extreme + 1) / (n_perm + 1)


def _align_y_to_provinces(df_year: pd.DataFrame, value_col: str, provinces: list):
    """按 config.PROVINCES 顺序取向量；缺失省份记为 nan。"""
    sub = df_year.drop_duplicates("province").set_index("province")[value_col]
    vec = np.array([sub[p] if p in sub.index and pd.notna(sub[p]) else np.nan for p in provinces])
    return vec, provinces


def moran_analysis(
    df: pd.DataFrame,
    W: np.ndarray,
    value_col: str = VALUE_COL,
    n_perm: int = 499,
    provinces=None,
) -> dict:
    """
    逐年全局 Moran's I（含置换 p 值）；最后一年的局部 Moran's I（LISA）。
    W 的行/列顺序须与 provinces 一致。
    """
    if provinces is None:
        provinces = list(config.PROVINCES)
    n = len(provinces)
    if W.shape != (n, n):
        raise ValueError(f"权重矩阵形状应为 ({n},{n})，当前为 {W.shape}")

    years = sorted(df["year"].unique())
    global_rows = []
    for y in years:
        df_y = df[df["year"] == y]
        x, _ = _align_y_to_provinces(df_y, value_col, provinces)
        if np.any(np.isnan(x)) or np.std(x, ddof=0) == 0:
            global_rows.append({"year": y, "moran_I": np.nan, "p_value_perm": np.nan, "n": int(np.sum(~np.isnan(x)))})
            continue
        z = (x - np.mean(x)) / np.std(x, ddof=0)
        I = _morans_I_global(z, W)
        pval = _moran_global_perm_pvalue(z, W, I, n_perm=n_perm, seed=config.RANDOM_SEED + int(y))
        global_rows.append({"year": y, "moran_I": I, "p_value_perm": pval, "n": n})

    global_df = pd.DataFrame(global_rows)
    last_year = years[-1]
    df_last = df[df["year"] == last_year]
    x, prov_list = _align_y_to_provinces(df_last, value_col, provinces)
    local_records = []
    if not (np.any(np.isnan(x)) or np.std(x, ddof=0) == 0):
        z = (x - np.mean(x)) / np.std(x, ddof=0)
        lag = W @ z
        local_I = z * lag
        for i, p in enumerate(prov_list):
            zi, li, ii = z[i], lag[i], local_I[i]
            if zi >= 0 and li >= 0:
                quad = "HH"
            elif zi < 0 and li < 0:
                quad = "LL"
            elif zi < 0 and li >= 0:
                quad = "LH"
            else:
                quad = "HL"
            local_records.append(
                {
                    "province": p,
                    "year": last_year,
                    "z": zi,
                    "spatial_lag_z": li,
                    "local_moran": ii,
                    "quadrant": quad,
                }
            )
    local_df = pd.DataFrame(local_records)
    return {"global_moran": global_df, "local_moran_lisa": local_df, "lisa_year": last_year}


def correlation_analysis(df: pd.DataFrame, cols=None) -> pd.DataFrame:
    """关键变量 Pearson 相关系数矩阵。"""
    if cols is None:
        cols = [c for c in KEY_NUMERIC_COLS if c in df.columns and pd.api.types.is_numeric_dtype(df[c])]
    if len(cols) < 2:
        return pd.DataFrame()
    sub = df[cols].dropna()
    return sub.corr(method="pearson")


def run_all_eda(df: pd.DataFrame, W: np.ndarray) -> dict:
    """依次运行全部 EDA 函数，返回结果字典。"""
    return {
        "descriptive_stats": descriptive_stats(df),
        "time_trend": time_trend_analysis(df),
        "dagum_gini": dagum_gini_analysis(df),
        "kernel_density": kernel_density_analysis(df),
        "moran": moran_analysis(df, W),
        "correlation": correlation_analysis(df),
    }


if __name__ == "__main__":
    path = config.DATA_PROCESSED / "panel_data.csv"
    if not path.exists():
        raise SystemExit(f"未找到数据文件: {path}")
    panel = pd.read_csv(path)
    W_mat = build_queen_weights(list(config.PROVINCES))
    results = run_all_eda(panel, W_mat)
    print("descriptive_stats:", results["descriptive_stats"].shape)
    print(results["descriptive_stats"].head(10))
    print("\ntime_trend tail:\n", results["time_trend"].tail(3))
    print("\ndagum_gini tail:\n", results["dagum_gini"].tail(3))
    print("\nkernel_density years:", list(results["kernel_density"].keys()))
    print("moran global tail:\n", results["moran"]["global_moran"].tail(3))
    print("local LISA rows:", len(results["moran"]["local_moran_lisa"]))
    print("\ncorrelation (subset):\n", results["correlation"].iloc[:5, :5])
