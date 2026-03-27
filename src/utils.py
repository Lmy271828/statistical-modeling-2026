"""工具函数：统计检验、辅助计算、数据生成器"""

import numpy as np
import pandas as pd
from scipy import stats
from itertools import combinations
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import config


# =====================================================================
# Dagum 基尼系数分解
# =====================================================================

def dagum_gini_decomposition(data: pd.DataFrame, value_col: str,
                              group_col: str, year_col: str) -> pd.DataFrame:
    """
    Dagum基尼系数分解：区域内差距(Gw)、区域间净差距(Gnb)、超变密度(Gt)。
    返回每年的分解结果 DataFrame。
    """
    results = []
    for year in sorted(data[year_col].unique()):
        df_y = data[data[year_col] == year]
        groups = df_y[group_col].unique()
        n = len(df_y)
        mu = df_y[value_col].mean()
        if mu == 0:
            continue

        # 总基尼
        vals = df_y[value_col].values
        G = _gini(vals)

        # 组内基尼
        Gw = 0.0
        group_data = {}
        for g in groups:
            v = df_y[df_y[group_col] == g][value_col].values
            group_data[g] = v
            nj = len(v)
            muj = v.mean()
            gj = _gini(v) if len(v) > 1 else 0
            Gw += (nj / n) ** 2 * (muj / mu) * gj

        # 组间交互
        Gnb = 0.0
        Gt = 0.0
        for gi, gj in combinations(groups, 2):
            vi, vj = group_data[gi], group_data[gj]
            ni, nj = len(vi), len(vj)
            mui, muj = vi.mean(), vj.mean()
            dij = _inter_group_gini(vi, vj)
            pij = _first_moment(vi, vj)

            contrib = (ni * nj) / (n ** 2 * mu) * dij * (mui + muj)
            Gnb += contrib * (1 - pij)
            Gt += contrib * pij

        results.append({
            "year": year, "G": G, "Gw": Gw, "Gnb": Gnb, "Gt": Gt,
            "Gw_share": Gw / G if G > 0 else 0,
            "Gnb_share": Gnb / G if G > 0 else 0,
            "Gt_share": Gt / G if G > 0 else 0,
        })
    return pd.DataFrame(results)


def _gini(values):
    v = np.sort(values).astype(float)
    n = len(v)
    if n <= 1 or v.mean() == 0:
        return 0.0
    idx = np.arange(1, n + 1)
    return (2 * np.sum(idx * v) - (n + 1) * np.sum(v)) / (n * np.sum(v))


def _inter_group_gini(a, b):
    total = 0.0
    for x in a:
        for y in b:
            total += abs(x - y)
    n = len(a) * len(b)
    mu = (a.mean() + b.mean()) / 2
    return total / (2 * n * mu) if mu > 0 else 0


def _first_moment(a, b):
    """组间第一阶矩 p_ij"""
    count = 0
    total = 0
    for x in a:
        for y in b:
            if x > y:
                total += x - y
            count += 1
    dij_sum = sum(abs(x - y) for x in a for y in b)
    return total / dij_sum if dij_sum > 0 else 0


# =====================================================================
# 统计检验辅助
# =====================================================================

def hausman_test(fe_params, re_params, fe_cov, re_cov):
    """Hausman检验：固定效应 vs 随机效应"""
    b_diff = fe_params - re_params
    cov_diff = fe_cov - re_cov
    try:
        chi2 = float(b_diff @ np.linalg.inv(cov_diff) @ b_diff)
    except np.linalg.LinAlgError:
        chi2 = float(b_diff @ np.linalg.pinv(cov_diff) @ b_diff)
    df = len(b_diff)
    p_value = 1 - stats.chi2.cdf(chi2, df)
    return {"chi2": chi2, "df": df, "p_value": p_value}


def vif_test(X: pd.DataFrame) -> pd.DataFrame:
    """计算各变量的方差膨胀因子(VIF)"""
    from sklearn.linear_model import LinearRegression
    vif_data = []
    for i, col in enumerate(X.columns):
        y_i = X[col].values
        X_i = X.drop(columns=[col]).values
        r2 = LinearRegression().fit(X_i, y_i).score(X_i, y_i)
        vif_data.append({"variable": col, "VIF": 1 / (1 - r2) if r2 < 1 else np.inf})
    return pd.DataFrame(vif_data)


def unit_root_test(series, method="ADF"):
    """单位根检验(ADF)"""
    from statsmodels.tsa.stattools import adfuller
    result = adfuller(series.dropna(), autolag="AIC")
    return {
        "test_stat": result[0],
        "p_value": result[1],
        "lags": result[2],
        "critical_values": result[4],
        "stationary": result[1] < 0.05,
    }


# =====================================================================
# 空间权重矩阵构建辅助
# =====================================================================

def build_queen_weights(provinces: list) -> np.ndarray:
    """基于省份地理邻接关系构建Queen空间权重矩阵（简化版）"""
    n = len(provinces)
    idx = {p: i for i, p in enumerate(provinces)}
    W = np.zeros((n, n))
    adjacency = {
        "北京": ["天津", "河北"],
        "天津": ["北京", "河北"],
        "河北": ["北京", "天津", "山西", "内蒙古", "辽宁", "山东", "河南"],
        "山西": ["河北", "内蒙古", "河南", "陕西"],
        "内蒙古": ["河北", "山西", "辽宁", "吉林", "黑龙江", "陕西", "甘肃", "宁夏"],
        "辽宁": ["河北", "内蒙古", "吉林"],
        "吉林": ["辽宁", "内蒙古", "黑龙江"],
        "黑龙江": ["吉林", "内蒙古"],
        "上海": ["江苏", "浙江"],
        "江苏": ["上海", "浙江", "安徽", "山东"],
        "浙江": ["上海", "江苏", "安徽", "江西", "福建"],
        "安徽": ["江苏", "浙江", "江西", "湖北", "河南", "山东"],
        "福建": ["浙江", "江西", "广东"],
        "江西": ["浙江", "安徽", "福建", "湖北", "湖南", "广东"],
        "山东": ["河北", "河南", "安徽", "江苏"],
        "河南": ["河北", "山西", "山东", "安徽", "湖北", "陕西"],
        "湖北": ["河南", "安徽", "江西", "湖南", "重庆", "陕西"],
        "湖南": ["湖北", "江西", "广东", "广西", "贵州", "重庆"],
        "广东": ["福建", "江西", "湖南", "广西", "海南"],
        "广西": ["广东", "湖南", "贵州", "云南"],
        "海南": ["广东"],
        "重庆": ["湖北", "湖南", "贵州", "四川", "陕西"],
        "四川": ["重庆", "贵州", "云南", "陕西", "甘肃", "青海"],
        "贵州": ["重庆", "湖南", "广西", "云南", "四川"],
        "云南": ["贵州", "广西", "四川"],
        "陕西": ["山西", "河南", "湖北", "重庆", "四川", "甘肃", "宁夏", "内蒙古"],
        "甘肃": ["内蒙古", "陕西", "四川", "青海", "宁夏", "新疆"],
        "青海": ["甘肃", "四川", "新疆"],
        "宁夏": ["内蒙古", "陕西", "甘肃"],
        "新疆": ["甘肃", "青海"],
    }
    for prov, neighbors in adjacency.items():
        if prov not in idx:
            continue
        for nb in neighbors:
            if nb in idx:
                W[idx[prov], idx[nb]] = 1
    row_sums = W.sum(axis=1, keepdims=True)
    row_sums[row_sums == 0] = 1
    W_norm = W / row_sums
    return W_norm


def build_economic_weights(gdp_data: pd.DataFrame, year: int,
                           provinces: list) -> np.ndarray:
    """基于经济距离构建空间权重矩阵"""
    n = len(provinces)
    idx = {p: i for i, p in enumerate(provinces)}
    W = np.zeros((n, n))
    df_y = gdp_data[gdp_data["year"] == year]
    gdp_map = dict(zip(df_y["province"], df_y["pgdp"]))

    for i, pi in enumerate(provinces):
        for j, pj in enumerate(provinces):
            if i != j:
                gi = gdp_map.get(pi, 1)
                gj = gdp_map.get(pj, 1)
                W[i, j] = 1.0 / (1.0 + abs(gi - gj))

    row_sums = W.sum(axis=1, keepdims=True)
    row_sums[row_sums == 0] = 1
    return W / row_sums


# =====================================================================
# 标准化 & 指标构建
# =====================================================================

def entropy_weight(df: pd.DataFrame, cols: list) -> pd.Series:
    """熵权法计算综合指数"""
    X = df[cols].copy()
    for c in cols:
        rng = X[c].max() - X[c].min()
        X[c] = (X[c] - X[c].min()) / rng if rng > 0 else 0

    X = X + 1e-10
    P = X.div(X.sum(axis=0), axis=1)
    n = len(X)
    k = 1 / np.log(n)
    E = -k * (P * np.log(P)).sum(axis=0)
    D = 1 - E
    weights = D / D.sum()
    return (X * weights).sum(axis=1)
