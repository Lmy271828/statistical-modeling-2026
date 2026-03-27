export interface SourceFile {
  name: string;
  path: string;
  description: string;
  lines: number;
  content: string;
}

export const sourceFiles: SourceFile[] = [
  {
    name: "config.py",
    path: "config.py",
    description: "全局配置",
    lines: 153,
    content: `"""全局配置参数"""
from pathlib import Path

# ============ 路径配置 ============
PROJECT_ROOT = Path(__file__).resolve().parent
DATA_RAW = PROJECT_ROOT / "data" / "raw"
DATA_RAW_CEADS = DATA_RAW / "ceads"
DATA_RAW_NBS = DATA_RAW / "nbs"
DATA_PROCESSED = PROJECT_ROOT / "data" / "processed"
DATA_SPATIAL = PROJECT_ROOT / "data" / "spatial"
FIGURES_DIR = PROJECT_ROOT / "figures"
REPORT_DIR = PROJECT_ROOT / "report"

for d in [DATA_RAW, DATA_RAW_CEADS, DATA_RAW_NBS,
          DATA_PROCESSED, DATA_SPATIAL, FIGURES_DIR, REPORT_DIR]:
    d.mkdir(parents=True, exist_ok=True)

# ============ 数据源配置 ============
NBS_API_URL = "https://data.stats.gov.cn/easyquery.htm"
NBS_DBCODE = "fsnd"

NBS_INDICATORS = {
    # 国民经济核算
    "A020101": "gdp",                       # 地区生产总值(亿元)
    "A020102": "gdp_primary",               # 第一产业增加值(亿元)
    "A020103": "gdp_secondary",             # 第二产业增加值(亿元)
    "A020104": "gdp_tertiary",              # 第三产业增加值(亿元)
    # 人口
    "A030101": "population",                # 年末常住人口(万人)
    "A030102": "pop_urban",                 # 城镇人口(万人)
    # 就业
    "A040101": "employment",                # 城镇单位就业人员(万人)
    # 能源消费量
    "A070601": "coal_consumption",          # 煤炭消费量(万吨)
    "A070609": "electricity_consumption",   # 电力消费量(亿千瓦小时)
    # 能源强度
    "A070701": "energy_intensity_gdp",      # 单位GDP能耗(吨标准煤/万元)
    # 财政
    "A080101": "fiscal_revenue",            # 地方财政一般预算收入(亿元)
    # 科技创新
    "A0N0102": "rd_expenditure",            # 规模以上工业R&D经费(万元)
    "A0N0401": "patent_applications",       # 国内专利申请受理量(项)
    "A0N0601": "tech_market_turnover",      # 技术市场成交额(亿元)
    # 环境
    "A0C0601": "so2_emission",              # 二氧化硫排放量(万吨)
    "A0C0602": "nox_emission",              # 氮氧化物排放量(万吨)
    # 投资增速
    "A050O01": "fixed_invest_growth",       # 固定资产投资增速(%)
}

PROVINCE_CODES = {
    "110000": "北京", "120000": "天津", "130000": "河北",
    "140000": "山西", "150000": "内蒙古",
    "210000": "辽宁", "220000": "吉林", "230000": "黑龙江",
    "310000": "上海", "320000": "江苏", "330000": "浙江",
    "340000": "安徽", "350000": "福建", "360000": "江西",
    "370000": "山东",
    "410000": "河南", "420000": "湖北", "430000": "湖南",
    "440000": "广东", "450000": "广西", "460000": "海南",
    "500000": "重庆", "510000": "四川", "520000": "贵州",
    "530000": "云南",
    "610000": "陕西", "620000": "甘肃", "630000": "青海",
    "640000": "宁夏", "650000": "新疆",
}

CEADS_PROVINCE_NAME_MAP = {
    "Beijing": "北京", "Tianjin": "天津", "Hebei": "河北",
    "Shanxi": "山西", "Inner Mongolia": "内蒙古", "InnerMongolia": "内蒙古",
    "Liaoning": "辽宁", "Jilin": "吉林", "Heilongjiang": "黑龙江",
    "Shanghai": "上海", "Jiangsu": "江苏", "Zhejiang": "浙江",
    "Anhui": "安徽", "Fujian": "福建", "Jiangxi": "江西",
    "Shandong": "山东",
    "Henan": "河南", "Hubei": "湖北", "Hunan": "湖南",
    "Guangdong": "广东", "Guangxi": "广西", "Hainan": "海南",
    "Chongqing": "重庆", "Sichuan": "四川", "Guizhou": "贵州",
    "Yunnan": "云南",
    "Shaanxi": "陕西", "Gansu": "甘肃", "Qinghai": "青海",
    "Ningxia": "宁夏", "Xinjiang": "新疆",
}

# ============ 数据参数 ============
YEAR_START = 1997
YEAR_END = 2022
YEARS = list(range(YEAR_START, YEAR_END + 1))
N_YEARS = len(YEARS)

PROVINCES = [
    "北京", "天津", "河北", "山西", "内蒙古",
    "辽宁", "吉林", "黑龙江",
    "上海", "江苏", "浙江", "安徽", "福建", "江西", "山东",
    "河南", "湖北", "湖南", "广东", "广西", "海南",
    "重庆", "四川", "贵州", "云南",
    "陕西", "甘肃", "青海", "宁夏", "新疆",
]
N_PROVINCES = len(PROVINCES)

REGIONS = {
    "东部": ["北京", "天津", "河北", "上海", "江苏", "浙江", "福建", "山东", "广东", "海南"],
    "中部": ["山西", "安徽", "江西", "河南", "湖北", "湖南"],
    "西部": ["内蒙古", "广西", "重庆", "四川", "贵州", "云南", "陕西", "甘肃", "青海", "宁夏", "新疆"],
    "东北": ["辽宁", "吉林", "黑龙江"],
}

PROVINCE_TO_REGION = {}
for region, provs in REGIONS.items():
    for p in provs:
        PROVINCE_TO_REGION[p] = region

# ============ 模型参数 ============
RANDOM_SEED = 42
TEST_RATIO = 0.2

# 预测情景设定（对标十五五规划）
SCENARIOS = {
    "基准情景": {
        "gdp_growth": 0.050,
        "energy_intensity_change": -0.025,
        "nonfossil_share_target": 0.22,
        "carbon_intensity_change": -0.035,
    },
    "政策增强": {
        "gdp_growth": 0.045,
        "energy_intensity_change": -0.035,
        "nonfossil_share_target": 0.25,
        "carbon_intensity_change": -0.045,
    },
    "绿色加速": {
        "gdp_growth": 0.040,
        "energy_intensity_change": -0.045,
        "nonfossil_share_target": 0.30,
        "carbon_intensity_change": -0.055,
    },
}

PREDICT_YEARS = list(range(2023, 2036))

# ============ 可视化参数 ============
REGION_COLORS = {
    "东部": "#e74c3c",
    "中部": "#3498db",
    "西部": "#2ecc71",
    "东北": "#f39c12",
}

SCENARIO_COLORS = {
    "基准情景": "#3498db",
    "政策增强": "#e67e22",
    "绿色加速": "#27ae60",
}

FONT_FAMILY = "SimHei"
DPI = 300`,
  },
  {
    name: "utils.py",
    path: "src/utils.py",
    description: "工具函数",
    lines: 237,
    content: `"""工具函数：统计检验、辅助计算、数据生成器"""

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
    return (X * weights).sum(axis=1)`,
  },
  {
    name: "data_collection.py",
    path: "src/data_collection.py",
    description: "数据采集",
    lines: 558,
    content: `"""
数据采集与预处理
================
数据来源：
  1. CEADS (ceads.net) —— 省级碳排放清单 (1997-2022)
  2. 国家统计局 (data.stats.gov.cn) —— 分省年度社会经济指标

采集策略：
  - CEADS: 网站提供 xlsx 下载，先尝试程序化批量下载；若因反爬限制失败，
           则提示用户手动下载并放入 data/raw/ceads/ 目录后自动解析。
  - NBS:   通过 easyquery.htm JSON API 逐指标批量拉取，无需登录。
"""

import time
import json
import warnings
import numpy as np
import pandas as pd
import requests
from pathlib import Path
import sys, os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import config
from src.utils import entropy_weight, build_queen_weights

warnings.filterwarnings("ignore", message="Unverified HTTPS request")

_SESSION = requests.Session()
_SESSION.verify = False
_SESSION.headers.update({
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/125.0.0.0 Safari/537.36"
    ),
    "Referer": "https://data.stats.gov.cn/easyquery.htm",
    "Accept": "application/json, text/javascript, */*; q=0.01",
})

# =====================================================================
# Part 1: 国家统计局数据采集
# =====================================================================

def _nbs_query(zb_code: str, sj_value: str = "LAST30") -> dict:
    """向国家统计局 easyquery 接口发送单次查询请求"""
    params = {
        "m": "QueryData",
        "dbcode": config.NBS_DBCODE,
        "rowcode": "reg",
        "colcode": "sj",
        "wds": json.dumps([{"wdcode": "zb", "valuecode": zb_code}]),
        "dfwds": json.dumps([{"wdcode": "sj", "valuecode": sj_value}]),
        "k1": str(int(time.time() * 1000)),
        "h": "1",
    }
    for attempt in range(3):
        try:
            resp = _SESSION.get(config.NBS_API_URL, params=params, timeout=30)
            resp.raise_for_status()
            data = resp.json()
            if data and data.get("returndata"):
                return data
        except Exception as e:
            print(f"  [NBS] 查询 {zb_code} 第{attempt+1}次失败: {e}")
            time.sleep(3 * (attempt + 1))
    return {}


def _parse_nbs_response(raw: dict) -> pd.DataFrame:
    """解析 easyquery API 返回的 JSON 数据"""
    rd = raw.get("returndata", {})
    datanodes = rd.get("datanodes", [])
    if not datanodes:
        return pd.DataFrame()

    wdnodes = rd.get("wdnodes", [])
    reg_map = {}
    zb_map = {}
    for wn in wdnodes:
        for node in wn.get("nodes", []):
            code = node.get("code", "")
            name = node.get("cname", "")
            if wn["wdcode"] == "reg":
                reg_map[code] = name
            elif wn["wdcode"] == "zb":
                zb_map[code] = name

    records = []
    for dn in datanodes:
        wds = {w["wdcode"]: w["valuecode"] for w in dn.get("wds", [])}
        reg_code = wds.get("reg", "")
        year_str = wds.get("sj", "")
        zb_code = wds.get("zb", "")
        val = dn.get("data", {}).get("data", None)
        has_data = dn.get("data", {}).get("hasdata", False)

        province = config.PROVINCE_CODES.get(reg_code, reg_map.get(reg_code, ""))
        if not province or province not in config.PROVINCES:
            continue

        try:
            year = int(year_str.replace("年", ""))
        except (ValueError, AttributeError):
            continue

        if not (config.YEAR_START <= year <= config.YEAR_END):
            continue

        records.append({
            "province": province,
            "year": year,
            "zb_code": zb_code,
            "value": float(val) if has_data and val is not None else np.nan,
        })
    return pd.DataFrame(records)


def fetch_nbs_data(cache: bool = True) -> pd.DataFrame:
    """
    批量采集国家统计局分省年度数据。
    每个指标调用一次 API，然后透视合并为宽表。
    """
    cache_path = config.DATA_RAW_NBS / "nbs_panel_raw.csv"
    if cache and cache_path.exists():
        print(f"[NBS] 使用缓存: {cache_path}")
        return pd.read_csv(cache_path, encoding="utf-8-sig")

    all_records = []
    indicators = config.NBS_INDICATORS
    sj_range = f"LAST{config.YEAR_END - config.YEAR_START + 5}"

    for i, (zb_code, col_name) in enumerate(indicators.items()):
        print(f"[NBS] ({i+1}/{len(indicators)}) 采集指标 {zb_code} -> {col_name} ...")
        raw = _nbs_query(zb_code, sj_range)
        if not raw:
            print(f"  [NBS] 指标 {zb_code} 返回空数据，跳过")
            continue

        df_part = _parse_nbs_response(raw)
        if df_part.empty:
            print(f"  [NBS] 指标 {zb_code} 解析后为空，跳过")
            continue

        df_part["col_name"] = col_name
        all_records.append(df_part)
        print(f"  [NBS] 获取 {len(df_part)} 条记录")
        time.sleep(1.5)

    if not all_records:
        raise RuntimeError("[NBS] 所有指标均获取失败，请检查网络连接")

    df_long = pd.concat(all_records, ignore_index=True)
    df_wide = df_long.pivot_table(
        index=["province", "year"],
        columns="col_name",
        values="value",
        aggfunc="first",
    ).reset_index()
    df_wide.columns.name = None

    df_wide.to_csv(cache_path, index=False, encoding="utf-8-sig")
    print(f"[NBS] 数据已保存至 {cache_path}, 形状: {df_wide.shape}")
    return df_wide


# =====================================================================
# Part 2: CEADS 碳排放数据加载
# =====================================================================

def _try_download_ceads() -> bool:
    """
    尝试从 CEADS 网站下载省级碳排放数据。
    CEADS 对直链有反爬保护，这里仅做探测性尝试。
    """
    test_urls = [
        "https://ceads.net/wp-content/uploads/data/province/Province_reference_CO2_emissions_1997_2022.xlsx",
        "https://ceads.net/wp-content/uploads/data/province/province_reference_co2_1997_2022.xlsx",
        "https://www.ceads.net.cn/wp-content/uploads/data/province/Province_Emission.xlsx",
    ]
    for url in test_urls:
        try:
            resp = requests.head(url, timeout=10, allow_redirects=True, verify=False)
            if resp.status_code == 200:
                print(f"[CEADS] 发现下载链接: {url}")
                r = requests.get(url, timeout=60, verify=False)
                fpath = config.DATA_RAW_CEADS / "ceads_province_co2.xlsx"
                fpath.write_bytes(r.content)
                print(f"[CEADS] 已下载至 {fpath}")
                return True
        except Exception:
            continue
    return False


def _parse_ceads_xlsx(fpath: Path) -> pd.DataFrame:
    """解析 CEADS 省级碳排放 xlsx 文件（适配多种格式）"""
    try:
        xls = pd.ExcelFile(fpath)
    except Exception as e:
        print(f"[CEADS] 无法读取 {fpath}: {e}")
        return pd.DataFrame()

    records = []
    name_map = config.CEADS_PROVINCE_NAME_MAP

    for sheet in xls.sheet_names:
        df = pd.read_excel(xls, sheet_name=sheet, header=None)
        if df.empty:
            continue

        for prov_en, prov_cn in name_map.items():
            if prov_en.lower() in sheet.lower():
                for _, row in df.iterrows():
                    try:
                        year = int(row.iloc[0])
                        co2 = float(row.iloc[1])
                        if config.YEAR_START <= year <= config.YEAR_END:
                            records.append({"province": prov_cn, "year": year, "co2": co2})
                    except (ValueError, TypeError):
                        continue
                break

    if not records:
        df_all = pd.read_excel(xls, sheet_name=0)
        str_cols = [c for c in df_all.columns if isinstance(c, str)]
        num_cols = [c for c in df_all.columns if not isinstance(c, str)]

        if len(str_cols) >= 1 and len(num_cols) >= 1:
            prov_col = str_cols[0]
            for _, row in df_all.iterrows():
                prov_raw = str(row[prov_col]).strip()
                prov_cn = name_map.get(prov_raw, prov_raw)
                if prov_cn not in config.PROVINCES:
                    for k, v in name_map.items():
                        if k.lower() in prov_raw.lower():
                            prov_cn = v
                            break
                if prov_cn not in config.PROVINCES:
                    continue
                for col in num_cols:
                    try:
                        year = int(col)
                        co2 = float(row[col])
                        if config.YEAR_START <= year <= config.YEAR_END:
                            records.append({"province": prov_cn, "year": year, "co2": co2})
                    except (ValueError, TypeError):
                        continue
        else:
            first_row = df_all.iloc[0].tolist() if not df_all.empty else []
            year_row_idx = None
            for idx, row in df_all.iterrows():
                vals = row.tolist()
                year_count = sum(1 for v in vals if isinstance(v, (int, float))
                                 and 1990 <= v <= 2030)
                if year_count >= 5:
                    year_row_idx = idx
                    break

            if year_row_idx is not None:
                years_row = df_all.iloc[year_row_idx]
                year_cols = {}
                for ci, v in enumerate(years_row):
                    try:
                        yr = int(v)
                        if config.YEAR_START <= yr <= config.YEAR_END:
                            year_cols[ci] = yr
                    except (ValueError, TypeError):
                        continue

                for idx, row in df_all.iterrows():
                    if idx <= year_row_idx:
                        continue
                    prov_raw = str(row.iloc[0]).strip()
                    prov_cn = name_map.get(prov_raw, prov_raw)
                    if prov_cn not in config.PROVINCES:
                        for k, v in name_map.items():
                            if k.lower() in prov_raw.lower():
                                prov_cn = v
                                break
                    if prov_cn not in config.PROVINCES:
                        continue
                    for ci, yr in year_cols.items():
                        try:
                            co2 = float(row.iloc[ci])
                            records.append({"province": prov_cn, "year": yr, "co2": co2})
                        except (ValueError, TypeError):
                            continue

    return pd.DataFrame(records)


def _parse_ceads_csv(fpath: Path) -> pd.DataFrame:
    """解析 CSV 格式的 CEADS 数据"""
    df = pd.read_csv(fpath, encoding="utf-8-sig")
    name_map = config.CEADS_PROVINCE_NAME_MAP

    if "province" in df.columns and "year" in df.columns and "co2" in df.columns:
        df["province"] = df["province"].map(
            lambda x: name_map.get(str(x).strip(), str(x).strip())
        )
        df = df[df["province"].isin(config.PROVINCES)]
        return df[["province", "year", "co2"]]

    str_cols = [c for c in df.columns if isinstance(c, str) and not c.isdigit()]
    num_cols = [c for c in df.columns if str(c).isdigit()]

    if str_cols and num_cols:
        prov_col = str_cols[0]
        records = []
        for _, row in df.iterrows():
            prov_raw = str(row[prov_col]).strip()
            prov_cn = name_map.get(prov_raw, prov_raw)
            if prov_cn not in config.PROVINCES:
                for k, v in name_map.items():
                    if k.lower() in prov_raw.lower():
                        prov_cn = v
                        break
            if prov_cn not in config.PROVINCES:
                continue
            for col in num_cols:
                try:
                    yr = int(col)
                    co2 = float(row[col])
                    if config.YEAR_START <= yr <= config.YEAR_END:
                        records.append({"province": prov_cn, "year": yr, "co2": co2})
                except (ValueError, TypeError):
                    continue
        return pd.DataFrame(records)

    return pd.DataFrame()


def load_ceads_data() -> pd.DataFrame:
    """
    加载 CEADS 省级碳排放数据。
    搜索优先级：
      1. data/raw/ceads/ 下已有的 xlsx/csv 文件
      2. 尝试自动下载
      3. 若仍失败，返回空 DataFrame 并打印指引
    """
    ceads_dir = config.DATA_RAW_CEADS
    existing = list(ceads_dir.glob("*.xlsx")) + list(ceads_dir.glob("*.csv"))

    if not existing:
        print("[CEADS] 本地无数据文件，尝试自动下载...")
        if _try_download_ceads():
            existing = list(ceads_dir.glob("*.xlsx")) + list(ceads_dir.glob("*.csv"))

    if not existing:
        print("\\n" + "=" * 70)
        print("[CEADS] 自动下载失败，请手动获取数据：")
        print("  1. 访问 https://ceads.net/data/province/")
        print("  2. 下载 'Province reference CO2 emissions 1997-2022' (xlsx)")
        print("     或按年份下载各省排放清单")
        print(f"  3. 将文件放入: {ceads_dir}")
        print("  4. 重新运行本脚本")
        print("=" * 70 + "\\n")
        return pd.DataFrame(columns=["province", "year", "co2"])

    all_dfs = []
    for f in existing:
        print(f"[CEADS] 解析文件: {f.name}")
        if f.suffix == ".xlsx":
            df_part = _parse_ceads_xlsx(f)
        else:
            df_part = _parse_ceads_csv(f)
        if not df_part.empty:
            all_dfs.append(df_part)

    if not all_dfs:
        print("[CEADS] 所有文件解析后均为空")
        return pd.DataFrame(columns=["province", "year", "co2"])

    df = pd.concat(all_dfs, ignore_index=True)
    df = df.drop_duplicates(subset=["province", "year"], keep="last")
    df = df.sort_values(["province", "year"]).reset_index(drop=True)
    print(f"[CEADS] 碳排放数据加载完毕: {df['province'].nunique()} 省, "
          f"{df['year'].nunique()} 年, {len(df)} 条")
    return df


# =====================================================================
# Part 3: 数据合并与清洗
# =====================================================================

def merge_and_clean(df_nbs: pd.DataFrame, df_ceads: pd.DataFrame) -> pd.DataFrame:
    """合并 NBS 社会经济数据与 CEADS 碳排放数据"""
    if df_ceads.empty:
        raise RuntimeError("[合并] CEADS 碳排放数据为空，无法继续。请先获取数据。")

    df = df_nbs.merge(df_ceads[["province", "year", "co2"]],
                      on=["province", "year"], how="left")

    print(f"\\n[合并] 合并后形状: {df.shape}")
    print(f"[合并] CO2缺失率: {df['co2'].isna().mean():.1%}")

    df["region"] = df["province"].map(config.PROVINCE_TO_REGION)

    if "gdp" in df.columns and "population" in df.columns:
        df["pgdp"] = df["gdp"] * 1e4 / df["population"].replace(0, np.nan)

    if "co2" in df.columns:
        if "population" in df.columns:
            df["co2_pc"] = df["co2"] / df["population"].replace(0, np.nan)
        if "gdp" in df.columns:
            df["co2_intensity"] = df["co2"] / df["gdp"].replace(0, np.nan)

    if "gdp_secondary" in df.columns and "gdp" in df.columns:
        df["industry_share"] = df["gdp_secondary"] / df["gdp"].replace(0, np.nan)
    if "gdp_tertiary" in df.columns and "gdp" in df.columns:
        df["service_share"] = df["gdp_tertiary"] / df["gdp"].replace(0, np.nan)

    if "pop_urban" in df.columns and "population" in df.columns:
        df["urbanization"] = df["pop_urban"] / df["population"].replace(0, np.nan)

    if "energy_intensity_gdp" in df.columns:
        df["energy_intensity"] = df["energy_intensity_gdp"]

    if "coal_consumption" in df.columns:
        df["coal_share_proxy"] = df["coal_consumption"]

    if "rd_expenditure" in df.columns:
        df["rd_expenditure_yi"] = df["rd_expenditure"] / 1e4

    pilot_map = {
        "北京": 2013, "天津": 2013, "上海": 2013,
        "重庆": 2014, "广东": 2013, "湖北": 2014, "福建": 2016,
    }
    df["carbon_trade_pilot"] = df.apply(
        lambda r: 1 if r["province"] in pilot_map
                       and r["year"] >= pilot_map[r["province"]] else 0,
        axis=1,
    )

    numeric_cols = df.select_dtypes(include=[np.number]).columns
    for col in numeric_cols:
        if df[col].isna().any():
            df[col] = df.groupby("province")[col].transform(
                lambda s: s.interpolate(method="linear", limit_direction="both")
            )

    remaining_na = df[numeric_cols].isna().sum()
    remaining_na = remaining_na[remaining_na > 0]
    if not remaining_na.empty:
        print(f"[合并] 插值后仍有缺失:\\n{remaining_na}")
        for col in remaining_na.index:
            df[col] = df[col].fillna(df[col].median())

    return df


def compute_digital_economy_index(df: pd.DataFrame) -> pd.DataFrame:
    """
    用可用的数字经济相关指标构建综合指数。
    国家统计局可直接获取的代理指标有限，使用R&D支出等科技类指标作为代理。
    """
    df = df.copy()

    digi_candidates = ["rd_expenditure", "patent_applications", "tech_market_turnover",
                        "electricity_consumption"]
    digi_cols = [c for c in digi_candidates if c in df.columns and df[c].notna().sum() > 10]

    if len(digi_cols) >= 1:
        df["digital_index"] = entropy_weight(df, digi_cols)
        dmin, dmax = df["digital_index"].min(), df["digital_index"].max()
        if dmax > dmin:
            df["digital_index"] = (df["digital_index"] - dmin) / (dmax - dmin)
        print(f"[数字经济] 使用指标 {digi_cols} 构建数字经济指数")
    else:
        df["digital_index"] = 0.5
        print("[数字经济] 无足够指标，使用默认值 0.5")

    return df


def add_log_variables(df: pd.DataFrame) -> pd.DataFrame:
    """添加对数变换变量（STIRPAT 模型需要）"""
    df = df.copy()
    log_map = {
        "ln_co2": "co2",
        "ln_pop": "population",
        "ln_pgdp": "pgdp",
        "ln_ei": "energy_intensity",
    }
    for new_col, src_col in log_map.items():
        if src_col in df.columns:
            df[new_col] = np.log(df[src_col].clip(lower=1e-6))
        else:
            print(f"[LOG] 缺少列 {src_col}，跳过 {new_col}")
    return df


# =====================================================================
# Part 4: 主入口
# =====================================================================

def prepare_full_dataset(skip_nbs: bool = False) -> pd.DataFrame:
    """
    完整数据准备流水线：
      1. 从国家统计局采集社会经济数据
      2. 加载 CEADS 碳排放数据
      3. 合并清洗
      4. 构建派生变量
    """
    print("=" * 60)
    print("  数据采集与预处理")
    print("=" * 60)

    print("\\n[步骤1] 采集国家统计局数据...")
    if skip_nbs:
        cache_path = config.DATA_RAW_NBS / "nbs_panel_raw.csv"
        if cache_path.exists():
            df_nbs = pd.read_csv(cache_path, encoding="utf-8-sig")
        else:
            raise FileNotFoundError(f"跳过NBS采集但缓存不存在: {cache_path}")
    else:
        df_nbs = fetch_nbs_data(cache=True)

    print(f"\\n[步骤2] 加载 CEADS 碳排放数据...")
    df_ceads = load_ceads_data()

    print(f"\\n[步骤3] 合并与清洗...")
    df = merge_and_clean(df_nbs, df_ceads)

    print(f"\\n[步骤4] 构建派生变量...")
    df = compute_digital_economy_index(df)
    df = add_log_variables(df)

    output_path = config.DATA_PROCESSED / "panel_data.csv"
    df.to_csv(output_path, index=False, encoding="utf-8-sig")
    print(f"\\n[完成] 面板数据已保存至 {output_path}")
    print(f"  形状: {df.shape}")
    print(f"  省份: {df['province'].nunique()}")
    print(f"  年份范围: {df['year'].min()} - {df['year'].max()}")

    W = build_queen_weights(config.PROVINCES)
    w_path = config.DATA_SPATIAL / "queen_weights.csv"
    pd.DataFrame(W, index=config.PROVINCES, columns=config.PROVINCES).to_csv(
        w_path, encoding="utf-8-sig"
    )
    print(f"  空间权重矩阵已保存至 {w_path}")

    return df


if __name__ == "__main__":
    df = prepare_full_dataset()
    print("\\n" + "=" * 40)
    print("数据概览：")
    print("=" * 40)
    print(df.describe().round(2))
    print(f"\\n省份列表: {sorted(df['province'].unique())}")
    missing = df.isnull().sum()
    missing = missing[missing > 0]
    if not missing.empty:
        print(f"\\n缺失情况:\\n{missing}")`,
  },
  {
    name: "eda.py",
    path: "src/eda.py",
    description: "探索性分析",
    lines: 249,
    content: `"""探索性数据分析：省域碳排放面板数据"""

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import numpy as np
import pandas as pd
from scipy.stats import gaussian_kde

import config
from src.utils import dagum_gini_decomposition, build_queen_weights

VALUE_COL = "co2"
KEY_NUMERIC_COLS = [
    "co2", "gdp", "population", "pgdp", "co2_pc", "co2_intensity",
    "energy_intensity", "coal_consumption", "electricity_consumption",
    "urbanization", "industry_share", "service_share", "digital_index",
    "rd_expenditure_yi", "so2_emission", "fiscal_revenue", "tech_market_turnover",
]


def _numeric_columns(df: pd.DataFrame) -> list:
    cols = [c for c in df.columns if c in KEY_NUMERIC_COLS and pd.api.types.is_numeric_dtype(df[c])]
    if VALUE_COL in df.columns and VALUE_COL not in cols and pd.api.types.is_numeric_dtype(df[VALUE_COL]):
        cols = [VALUE_COL] + [c for c in cols if c != VALUE_COL]
    return cols if cols else list(df.select_dtypes(include=[np.number]).columns)


def descriptive_stats(df: pd.DataFrame) -> pd.DataFrame:
    """按区域分组的描述性统计：均值、标准差、最小值、最大值、中位数。"""
    num_cols = _numeric_columns(df)
    if "region" not in df.columns:
        raise ValueError("数据框需包含 region 列")
    agg = df.groupby("region", observed=True)[num_cols].agg(["mean", "std", "min", "max", "median"])
    agg.columns = [f"{var}_{stat}" for var, stat in agg.columns]
    return agg.reset_index()


def time_trend_analysis(df: pd.DataFrame, value_col: str = VALUE_COL) -> pd.DataFrame:
    """全国及四大区域碳排放总量时间趋势（按年汇总）。"""
    if value_col not in df.columns:
        raise ValueError(f"缺少列 {value_col}")
    national = df.groupby("year", observed=True)[value_col].sum().reset_index()
    national = national.rename(columns={value_col: "全国"})
    by_region = df.pivot_table(
        index="year", columns="region", values=value_col,
        aggfunc="sum", observed=True,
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
    df: pd.DataFrame, years_select=None,
    value_col: str = VALUE_COL, n_points: int = 200,
) -> dict:
    """对选定年份的碳排放做核密度估计，返回 {年份: {'x': ndarray, 'y': ndarray}}。"""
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
    df: pd.DataFrame, W: np.ndarray,
    value_col: str = VALUE_COL, n_perm: int = 499, provinces=None,
) -> dict:
    """逐年全局 Moran's I（含置换 p 值）；最后一年的局部 Moran's I（LISA）。"""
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
            local_records.append({
                "province": p, "year": last_year,
                "z": zi, "spatial_lag_z": li, "local_moran": ii, "quadrant": quad,
            })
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
    print("\\ntime_trend tail:\\n", results["time_trend"].tail(3))
    print("\\ndagum_gini tail:\\n", results["dagum_gini"].tail(3))
    print("\\nkernel_density years:", list(results["kernel_density"].keys()))
    print("moran global tail:\\n", results["moran"]["global_moran"].tail(3))
    print("local LISA rows:", len(results["moran"]["local_moran_lisa"]))
    print("\\ncorrelation (subset):\\n", results["correlation"].iloc[:5, :5])`,
  },
  {
    name: "spatial_analysis.py",
    path: "src/spatial_analysis.py",
    description: "空间计量",
    lines: 459,
    content: `"""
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
    """从 CSV 加载 Queen 空间权重矩阵，按 config.PROVINCES 顺序对齐。"""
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
    """面板下 I_T ⊗ W"""
    n = W.shape[0]
    if T * n > 8000:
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
    t1 = np.trace(W.T @ W + W @ W)
    t_panel = T * t1
    return t1, t_panel


def _lm_diag_cache(y: np.ndarray, X: np.ndarray, Wp: np.ndarray) -> dict:
    """Anselin et al. (1996) LM 检验所需量"""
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
        "n": n, "sig2n": sig2n,
        "utwuDs": float(utwuDs), "utwyDs": float(utwyDs),
        "t": float(t_tr), "j": float(j),
    }


def lm_spatial_tests(y: np.ndarray, X: np.ndarray, W: np.ndarray) -> dict:
    """基于 OLS 残差的空间模型选择 LM 检验（含 Robust 形式）"""
    y = np.asarray(y, dtype=np.float64).ravel()
    X = np.asarray(X, dtype=np.float64)
    if X.ndim == 1:
        X = X.reshape(-1, 1)
    n, N = y.shape[0], W.shape[0]
    if W.shape[0] != W.shape[1]:
        raise ValueError("W 须为方阵")
    if n % N != 0:
        raise ValueError(f"样本量 n={n} 不能按空间单元数 N={N} 整除")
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
        "LM_lag": lm_lag_ans, "LM_lag_pvalue": p_lag,
        "LM_error": lm_err_ans, "LM_error_pvalue": p_err,
        "Robust_LM_lag": float(rlm_lag), "Robust_LM_lag_pvalue": p_rlag,
        "Robust_LM_error": float(rlm_err), "Robust_LM_error_pvalue": p_rerr,
        "LM_lag_simplified": lm_lag_user, "LM_lag_simplified_pvalue": p_lag_u,
        "LM_error_simplified": lm_err_user, "LM_error_simplified_pvalue": p_err_u,
        "T1_trace": float(np.trace(W.T @ W + W @ W)),
        "T_panel": int(T), "n": int(n_obs), "sigma2": float(sig2),
    }


def _within_transform_panel(df: pd.DataFrame, cols: list[str], province_col: str) -> pd.DataFrame:
    """按省份对指定列做组内离差。"""
    out = df.copy()
    for c in cols:
        mu = out.groupby(province_col)[c].transform("mean")
        out[c] = out[c] - mu
    return out


def _panel_sort(df: pd.DataFrame, province_col: str, year_col: str) -> pd.DataFrame:
    """时间优先，且各省顺序与 config.PROVINCES 一致。"""
    pord = df[province_col].map({p: i for i, p in enumerate(config.PROVINCES)})
    return (
        df.assign(_pord=pord)
        .sort_values([year_col, "_pord"], kind="mergesort")
        .drop(columns=["_pord"])
        .reset_index(drop=True)
    )


def spatial_durbin_model(
    df: pd.DataFrame, y_col: str, x_cols: list[str], W: np.ndarray,
    fixed_effects: str = "twoway", province_col: str = "province", year_col: str = "year",
) -> dict:
    """空间杜宾模型（SDM）的 IV/2SLS 近似"""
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
    y_stack = y_raw.reshape(T, n)
    X_stack = X_raw.reshape(T, n, len(x_cols))

    def lag_spatial(arr_2d: np.ndarray) -> np.ndarray:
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

    fs = sm.OLS(Wy_v, Z).fit()
    Wy_hat = fs.fittedvalues

    X2_parts = [Wy_hat, X_v, WX_v]
    if year_dummies is not None:
        X2_parts.append(year_dummies)
    X2 = np.column_stack(X2_parts)
    X2 = sm.add_constant(X2, has_constant="add")
    col_names = (
        ["const", "Wy"] + list(x_cols) + [f"W_{c}" for c in x_cols]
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
        rho, W, x_names=list(x_cols),
    )

    _p = np.asarray(ss.params).ravel()
    _se = np.asarray(ss.bse).ravel()
    _tv = np.asarray(ss.tvalues).ravel()
    _pv = np.asarray(ss.pvalues).ravel()

    coef_table = pd.DataFrame({
        "variable": col_names, "coef": _p, "std_error": _se, "t": _tv, "pvalue": _pv,
    })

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
        "results_second_stage": ss, "results_first_stage": fs,
        "fitted_values": ss.fittedvalues, "residuals": ss.resid,
    }


def compute_effects_decomposition(
    beta: np.ndarray, theta: np.ndarray, rho: float, W: np.ndarray,
    x_names: list[str] | None = None,
) -> dict:
    """LeSage & Pace 型效应分解"""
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
        rows.append({"variable": names[k], "direct": direct, "indirect": indirect, "total": total})
    direct_df = pd.DataFrame(rows)
    direct_df = direct_df[["variable", "direct", "indirect", "total"]]
    return {
        "direct_effects": direct_df[["variable", "direct"]].copy(),
        "indirect_effects": direct_df[["variable", "indirect"]].copy(),
        "total_effects": direct_df[["variable", "total"]].copy(),
        "detail": direct_df,
    }


def run_spatial_analysis(
    df: pd.DataFrame, y_col: str = "ln_co2", x_cols: list[str] | None = None,
) -> dict:
    """读取权重、准备平衡面板，依次运行 LM 检验与 SDM。"""
    if x_cols is None:
        x_cols = ["ln_pgdp", "ln_ei", "urbanization", "industry_share"]

    W = load_spatial_weights()
    d = _panel_sort(
        df[["province", "year", y_col] + x_cols].dropna(), "province", "year",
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
        "weights_shape": W.shape, "lm_tests": lm, "sdm": sdm,
        "y_col": y_col, "x_cols": x_cols,
        "n_obs": len(y), "n_provinces": n, "n_years": T,
    }


if __name__ == "__main__":
    path = config.DATA_PROCESSED / "panel_data.csv"
    panel = pd.read_csv(path, encoding="utf-8-sig")
    out = run_spatial_analysis(panel)
    print("LM 检验:")
    for k in [
        "LM_lag", "LM_lag_pvalue", "LM_error", "LM_error_pvalue",
        "Robust_LM_lag", "Robust_LM_lag_pvalue",
        "Robust_LM_error", "Robust_LM_error_pvalue",
    ]:
        print(f"  {k}: {out['lm_tests'][k]}")
    print("\\nSDM rho:", out["sdm"]["rho"], "R2:", out["sdm"]["r_squared"])
    print("\\n系数表（前 8 行）:")
    print(out["sdm"]["coef_table"].head(8).to_string(index=False))
    print("\\n效应分解 detail:")
    print(out["sdm"]["direct_effects"].merge(out["sdm"]["indirect_effects"], on="variable").merge(out["sdm"]["total_effects"], on="variable"))`,
  },
  {
    name: "panel_model.py",
    path: "src/panel_model.py",
    description: "面板回归",
    lines: 414,
    content: `"""面板计量模型：扩展 STIRPAT、中介效应、门槛回归与稳健性检验。"""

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
    "ln_pop", "ln_pgdp", "ln_ei",
    "industry_share", "urbanization",
    "digital_index", "rd_expenditure_yi",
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
    """扩展 STIRPAT：混合 OLS、双向 FE、RE；Hausman 检验。"""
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
        "pooled": res_pooled, "fe": res_fe, "re": res_re,
        "hausman": haus, "vif": vif_df,
        "y_name": STIRPAT_Y, "x_names": list(STIRPAT_X),
    }


def _mediation_path(
    df_panel: pd.DataFrame, mediator: str,
    controls_for_a: list, controls_for_yc: list,
) -> dict:
    """Baron–Kenny 四步，双向 FE；间接效应 Sobel。"""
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
        "eq_total_c": r_c, "eq_x_to_m_a": r_a,
        "eq_m_to_y_b": r_b, "eq_x_to_y_control_m_c_prime": r_cp,
        "coef_c": float(r_c.params[MEDIATION_X]),
        "coef_a": a, "coef_b": b,
        "coef_c_prime": float(r_cp.params[MEDIATION_X]),
        "sobel": sobel,
    }


def mediation_analysis(df: pd.DataFrame) -> dict:
    """三条中介路径（双向 FE）"""
    d = _prepare_panel(df)
    base_a_ind = ["ln_pop", "ln_pgdp", "ln_ei", "urbanization", "rd_expenditure_yi"]
    base_a_rd = ["ln_pop", "ln_pgdp", "ln_ei", "urbanization", "industry_share"]
    base_a_ei = ["ln_pop", "ln_pgdp", "urbanization", "industry_share", "rd_expenditure_yi"]
    base_y_ind = ["ln_pop", "ln_pgdp", "ln_ei", "urbanization", "rd_expenditure_yi"]
    base_y_rd = ["ln_pop", "ln_pgdp", "ln_ei", "urbanization", "industry_share"]
    base_y_ei = ["ln_pop", "ln_pgdp", "urbanization", "industry_share", "rd_expenditure_yi"]

    out = {
        "industry_share": _mediation_path(d, "industry_share", base_a_ind, base_y_ind),
        "rd_expenditure_yi": _mediation_path(d, "rd_expenditure_yi", base_a_rd, base_y_rd),
        "energy_intensity": _mediation_path(d, "energy_intensity", base_a_ei, base_y_ei),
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
    df: pd.DataFrame, threshold_var: str = "digital_index",
    dep_var: str = "ln_co2", indep_vars: list | None = None,
    n_bootstrap: int = 200, n_grid: int = 100, random_state: int | None = None,
) -> dict:
    """单门槛：在 threshold_var 的 10%–90% 分位网格上最小化分段样本 RSS。"""
    rng = np.random.default_rng(
        random_state if random_state is not None else config.RANDOM_SEED
    )
    if indep_vars is None:
        indep_vars = [
            c for c in STIRPAT_X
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
        return _rss_two_way_fe(low, dep_var, indep_vars) + _rss_two_way_fe(high, dep_var, indep_vars)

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
    fit_low = _fit_two_way_fe(d_low[dep_var], sm.add_constant(d_low[xn].astype(float)))
    fit_high = _fit_two_way_fe(d_high[dep_var], sm.add_constant(d_high[xn].astype(float)))

    n = len(work)
    k = len(xn) + 1
    df1 = k
    df2 = max(n - 4 * k, 1)
    rss_diff = rss_linear - rss_star
    f_stat = (rss_diff / df1) / (rss_star / df2) if rss_star > 0 else np.nan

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
        if f_boot and np.isfinite(f_stat) else np.nan
    )
    p_f = 1 - stats.f.cdf(f_stat, df1, df2) if np.isfinite(f_stat) else np.nan

    return {
        "threshold_var": threshold_var, "dep_var": dep_var,
        "indep_vars": list(indep_vars), "gamma": gamma_star,
        "rss_linear": rss_linear, "rss_threshold": rss_star,
        "n_low": len(low_f), "n_high": len(high_f),
        "coef_low": fit_low.params, "coef_high": fit_high.params,
        "f_stat": float(f_stat) if np.isfinite(f_stat) else np.nan,
        "p_value_f": float(p_f), "p_value_bootstrap": float(p_boot),
        "n_bootstrap_effective": len(f_boot), "df1": df1, "df2": df2,
    }


def robustness_checks(df: pd.DataFrame) -> dict:
    """稳健性：人均碳排放对数；2005–2022 子样本；增加控制变量。"""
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

    all_idx = sorted(set().union(*[r.index for r in rows]))
    comp = pd.DataFrame({r.name: r.reindex(all_idx) for r in rows}).T

    return {
        "comparison_table": comp,
        "models": {
            "baseline_ln_co2": r_base, "dep_ln_co2_pc": r_pc,
            "years_2005_2022": r_sub, "extra_controls": r_ext,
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
    print("\\n=== STIRPAT Hausman ===")
    print(s["hausman"])
    print("\\n=== VIF (前 5 行) ===")
    print(s["vif"].head())

    m = mediation_analysis(panel)
    print("\\n=== 中介：industry_share 路径 Sobel ===")
    print(m["industry_share"]["sobel"])

    t = threshold_regression(panel, n_bootstrap=50)
    print("\\n=== 门槛 ===")
    print("gamma:", t["gamma"], "F:", t["f_stat"], "p_boot:", t["p_value_bootstrap"])

    r = robustness_checks(panel)
    print("\\n=== 稳健性对比表（节选） ===")
    print(r["comparison_table"].iloc[:, :6].round(4))

    full = run_panel_analysis(panel)
    print("\\nrun_panel_analysis 键:", list(full.keys()))`,
  },
  {
    name: "ml_prediction.py",
    path: "src/ml_prediction.py",
    description: "机器学习预测",
    lines: 563,
    content: `"""
机器学习与时序预测模块：Prophet / LSTM / 组合预测、情景投射、达峰识别。
2026 统计建模大赛 — 省域碳排放路径预测。
"""

import sys
import os
import warnings

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import numpy as np
import pandas as pd

import config

np.random.seed(config.RANDOM_SEED)

# ---------------------------------------------------------------------------
# 可选依赖
# ---------------------------------------------------------------------------
try:
    from prophet import Prophet
    _HAS_PROPHET = True
except Exception:  # noqa: BLE001
    Prophet = None
    _HAS_PROPHET = False

try:
    import torch
    import torch.nn as nn
    _HAS_TORCH = True
except Exception:  # noqa: BLE001
    torch = None
    nn = None
    _HAS_TORCH = False

try:
    from statsmodels.tsa.arima.model import ARIMA
    from statsmodels.tsa.holtwinters import ExponentialSmoothing
    _HAS_STATSMODELS = True
except Exception:  # noqa: BLE001
    ARIMA = None
    ExponentialSmoothing = None
    _HAS_STATSMODELS = False

try:
    from sklearn.linear_model import LinearRegression
    from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
    _HAS_SKLEARN = True
except Exception:  # noqa: BLE001
    LinearRegression = None
    mean_absolute_error = mean_squared_error = r2_score = None
    _HAS_SKLEARN = False


# ---------------------------------------------------------------------------
# 内部工具
# ---------------------------------------------------------------------------

def _prepare_series(series: pd.Series) -> pd.Series:
    s = series.dropna().copy()
    s.index = s.index.astype(int)
    s = s.sort_index()
    s = pd.to_numeric(s, errors="coerce").dropna()
    return s.astype(float)


def _linear_trend_expsmooth_forecast(
    years_hist: np.ndarray, y_hist: np.ndarray,
    future_years: np.ndarray, alpha: float = 0.35,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """线性趋势 + 简单指数平滑，用于 Prophet 不可用时的回退。"""
    n = len(y_hist)
    if n < 2:
        last = float(y_hist[-1]) if n else 0.0
        yhat = np.full(len(future_years), last, dtype=float)
        return yhat, yhat * 0.95, yhat * 1.05

    t = years_hist.astype(float)
    if _HAS_SKLEARN:
        lr = LinearRegression()
        lr.fit(t.reshape(-1, 1), y_hist)
        trend_hist = lr.predict(t.reshape(-1, 1))
        slope = float(lr.coef_[0])
        intercept = float(lr.intercept_)
    else:
        slope, intercept = np.polyfit(t, y_hist, 1)
        trend_hist = intercept + slope * t

    resid = y_hist - trend_hist
    level = float(resid[0])
    for r in resid[1:]:
        level = alpha * r + (1 - alpha) * level

    yhat_list = []
    last_level = level
    last_t = float(years_hist[-1])
    for fy in future_years:
        last_t = float(fy)
        tr = intercept + slope * last_t
        pred = tr + last_level
        last_level = alpha * 0 + (1 - alpha) * last_level
        yhat_list.append(pred)

    yhat = np.array(yhat_list, dtype=float)
    resid_std = float(np.std(resid)) if n > 1 else float(np.abs(y_hist[-1]) * 0.05 + 1e-6)
    band = 1.96 * resid_std * np.sqrt(1 + np.arange(len(future_years), dtype=float) * 0.08)
    lower = yhat - band
    upper = yhat + band
    return yhat, lower, upper


def prophet_forecast(series: pd.Series, periods: int = 13) -> pd.DataFrame:
    """对单省碳排放时序用 Prophet 预测；不可用时回退。"""
    s = _prepare_series(series)
    last_year = int(s.index.max())
    future_years = np.arange(last_year + 1, last_year + 1 + periods, dtype=int)

    if len(s) < 3:
        yhat = np.full(periods, float(s.iloc[-1]) if len(s) else 0.0)
        out = pd.DataFrame({
            "year": future_years, "yhat": yhat,
            "yhat_lower": yhat * 0.95, "yhat_upper": yhat * 1.05,
        })
        return out

    if _HAS_PROPHET:
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                df_p = pd.DataFrame({
                    "ds": pd.to_datetime(s.index.astype(str) + "-01-01"),
                    "y": s.values.astype(float),
                })
                m = Prophet(
                    yearly_seasonality=False,
                    weekly_seasonality=False,
                    daily_seasonality=False,
                )
                m.fit(df_p)
                f = m.make_future_dataframe(periods=periods, freq="YS", include_history=False)
                fc = m.predict(f)
            yhat = fc["yhat"].values.astype(float)
            lower = fc["yhat_lower"].values.astype(float)
            upper = fc["yhat_upper"].values.astype(float)
            out = pd.DataFrame({
                "year": future_years, "yhat": yhat,
                "yhat_lower": lower, "yhat_upper": upper,
            })
            return out
        except Exception:  # noqa: BLE001
            pass

    yhat, lower, upper = _linear_trend_expsmooth_forecast(
        s.index.values.astype(int), s.values.astype(float), future_years
    )
    return pd.DataFrame({
        "year": future_years, "yhat": yhat,
        "yhat_lower": lower, "yhat_upper": upper,
    })


def _lstm_forecast_torch(series: pd.Series, periods: int, hidden_size: int, epochs: int) -> np.ndarray:
    assert torch is not None and nn is not None
    s = _prepare_series(series)
    vals_raw = s.values.astype(np.float32)
    window = 5
    if len(vals_raw) < window + 2:
        return np.full(periods, float(vals_raw[-1]) if len(vals_raw) else 0.0)

    mu = float(np.mean(vals_raw))
    sig = float(np.std(vals_raw)) + 1e-6
    vals = (vals_raw - mu) / sig

    torch.manual_seed(config.RANDOM_SEED)
    X_list, y_list = [], []
    for i in range(window, len(vals)):
        X_list.append(vals[i - window : i])
        y_list.append(vals[i])
    X = np.stack(X_list, axis=0)[:, :, np.newaxis]
    y = np.array(y_list, dtype=np.float32)

    X_t = torch.from_numpy(X)
    y_t = torch.from_numpy(y)

    class SmallLSTM(nn.Module):
        def __init__(self) -> None:
            super().__init__()
            self.lstm = nn.LSTM(1, hidden_size, batch_first=True)
            self.fc = nn.Linear(hidden_size, 1)

        def forward(self, x: "torch.Tensor") -> "torch.Tensor":
            o, _ = self.lstm(x)
            return self.fc(o[:, -1, :]).squeeze(-1)

    model = SmallLSTM()
    opt = torch.optim.Adam(model.parameters(), lr=0.05)
    loss_fn = nn.MSELoss()
    model.train()
    for _ in range(epochs):
        opt.zero_grad()
        pred = model(X_t)
        loss = loss_fn(pred, y_t)
        loss.backward()
        opt.step()

    model.eval()
    preds = []
    seq = vals[-window:].copy()
    with torch.no_grad():
        for _ in range(periods):
            inp = torch.from_numpy(seq[-window:].reshape(1, window, 1))
            p = float(model(inp).numpy().reshape(-1)[0])
            preds.append(p * sig + mu)
            seq = np.append(seq, p)
    return np.array(preds, dtype=float)


def _lstm_forecast_numpy_simple(series: pd.Series, periods: int) -> np.ndarray:
    """极简门控递归（近似 LSTM 思路）：无 torch 时的轻量回退。"""
    s = _prepare_series(series)
    vals = s.values.astype(float)
    window = 5
    if len(vals) < window + 1:
        return np.full(periods, float(vals[-1]) if len(vals) else 0.0)

    rng = np.random.default_rng(config.RANDOM_SEED)
    W = rng.normal(scale=0.1, size=(window,))
    b = 0.0
    lr = 0.05
    for _ in range(200):
        grad_W = np.zeros_like(W)
        grad_b = 0.0
        for i in range(window, len(vals)):
            x = vals[i - window : i]
            pred = np.tanh(np.dot(W, x) + b)
            err = pred - vals[i]
            g = (1 - pred**2) * err
            grad_W += g * x
            grad_b += g
        W -= lr * grad_W / (len(vals) - window)
        b -= lr * grad_b / (len(vals) - window)

    seq = list(vals[-window:])
    preds = []
    for _ in range(periods):
        x = np.array(seq[-window:])
        p = float(np.tanh(np.dot(W, x) + b))
        preds.append(p)
        seq.append(p)
    return np.array(preds, dtype=float)


def _arima_or_es_forecast(series: pd.Series, periods: int) -> np.ndarray:
    s = _prepare_series(series)
    y = s.values.astype(float)
    if len(y) < 4:
        return np.full(periods, float(y[-1]) if len(y) else 0.0)
    if _HAS_STATSMODELS:
        try:
            m = ARIMA(y, order=(1, 1, 1))
            fit = m.fit()
            fc = fit.forecast(steps=periods)
            return np.asarray(fc, dtype=float).reshape(-1)
        except Exception:  # noqa: BLE001
            try:
                m2 = ExponentialSmoothing(y, trend="add", seasonal=None)
                fit2 = m2.fit(optimized=True)
                fc2 = fit2.forecast(periods)
                return np.asarray(fc2, dtype=float).reshape(-1)
            except Exception:  # noqa: BLE001
                pass
    alpha = 0.4
    level = y[0]
    for v in y[1:]:
        level = alpha * v + (1 - alpha) * level
    out = []
    for _ in range(periods):
        out.append(level)
        level = alpha * level + (1 - alpha) * level
    return np.array(out, dtype=float)


def lstm_forecast(
    series: pd.Series, periods: int = 13,
    hidden_size: int = 32, epochs: int = 100,
) -> pd.DataFrame:
    """LSTM 时序预测（window=5）"""
    s = _prepare_series(series)
    last_year = int(s.index.max())
    future_years = np.arange(last_year + 1, last_year + 1 + periods, dtype=int)

    if _HAS_TORCH:
        try:
            yhat = _lstm_forecast_torch(s, periods, hidden_size, epochs)
        except Exception:  # noqa: BLE001
            yhat = _arima_or_es_forecast(s, periods)
    else:
        try:
            yhat = _lstm_forecast_numpy_simple(s, periods)
        except Exception:  # noqa: BLE001
            yhat = _arima_or_es_forecast(s, periods)

    return pd.DataFrame({"year": future_years, "yhat": yhat.astype(float)})


def combined_forecast(
    series: pd.Series, periods: int = 13,
    weights: dict[str, float] | None = None, auto_cv: bool = False,
) -> pd.DataFrame:
    """Prophet 与 LSTM 加权组合。"""
    s = _prepare_series(series)
    last_year = int(s.index.max())
    future_years = np.arange(last_year + 1, last_year + 1 + periods, dtype=int)

    pf_full = prophet_forecast(s, periods=periods)
    lf_full = lstm_forecast(s, periods=periods)

    w_p = 0.5
    if auto_cv:
        val_len = min(3, max(0, len(s) - 5))
        if val_len > 0 and len(s) > val_len + 5:
            train_end = int(s.index.values.astype(int)[-val_len - 1])
            s_train = s[s.index <= train_end]
            pyears = s.index.values.astype(int)[-val_len:]
            y_true = s.loc[pyears].values.astype(float)
            best_mae = np.inf
            for w in np.linspace(0, 1, 21):
                pf_v = prophet_forecast(s_train, periods=val_len)
                lf_v = lstm_forecast(s_train, periods=val_len)
                if not np.array_equal(pf_v["year"].values.astype(int), pyears):
                    pf_v = pf_v.copy()
                    lf_v = lf_v.copy()
                    pf_v["year"] = pyears
                    lf_v["year"] = pyears
                comb = w * pf_v["yhat"].values + (1 - w) * lf_v["yhat"].values
                mae = float(np.mean(np.abs(comb - y_true)))
                if mae < best_mae:
                    best_mae = mae
                    w_p = w
    elif weights is not None:
        w_p = float(weights.get("prophet", 0.5))

    w_l = 1.0 - w_p
    y_comb = w_p * pf_full["yhat"].values + w_l * lf_full["yhat"].values
    return pd.DataFrame({
        "year": future_years,
        "yhat_prophet": pf_full["yhat"].values.astype(float),
        "yhat_lstm": lf_full["yhat"].values.astype(float),
        "yhat_combined": y_comb.astype(float),
    })


def scenario_projection(
    df: pd.DataFrame, province: str, scenario_params: dict,
    base_year: int = 2022, periods: int = 13,
) -> pd.Series:
    """基于 STIRPAT 简化的情景投射"""
    sub = df[(df["province"] == province) & (df["year"] == base_year)]
    if sub.empty:
        raise ValueError(f"未找到省份 {province} 在 {base_year} 年的数据")

    row = sub.iloc[0]
    co2_0 = float(row["co2"])
    gdp_g = float(scenario_params["gdp_growth"])
    ci_chg = float(scenario_params["carbon_intensity_change"])
    ei_chg = float(scenario_params.get("energy_intensity_change", 0.0))
    nf_tgt = float(scenario_params.get("nonfossil_share_target", 0.2))

    base_all = df[df["year"] == base_year]
    nat_mean_int = float(base_all["co2_intensity"].mean())
    prov_int = float(row["co2_intensity"])
    ratio = prov_int / (nat_mean_int + 1e-9)
    province_adj = 1.0 + float(np.clip(0.15 * (ratio - 1.0), -0.06, 0.06))

    nf_base = 0.2
    tech_factor = (1.0 + 0.35 * ei_chg) * (1.0 - 0.12 * (nf_tgt - nf_base))

    years_out = list(range(base_year + 1, base_year + 1 + periods))
    co2_path = []
    c = co2_0
    for _ in years_out:
        c = c * (1.0 + gdp_g) * (1.0 + ci_chg) * province_adj * tech_factor
        co2_path.append(c)

    return pd.Series(co2_path, index=pd.Index(years_out, name="year"), name="co2")


def predict_peak_year(forecast_series: pd.Series) -> tuple[int | str, float]:
    """从预测序列识别达峰年"""
    s = forecast_series.dropna().astype(float).sort_index()
    if s.empty:
        return (">2035", float("nan"))

    years = s.index.astype(int).values
    vals = s.values.astype(float)

    py = np.array(config.PREDICT_YEARS, dtype=int)
    mask = np.isin(years, py)
    if np.sum(mask) >= 2:
        yv = vals[mask]
        yrs = years[mask]
        order = np.argsort(yrs)
        yv, yrs = yv[order], yrs[order]
        if int(yrs[-1]) >= 2035 and np.all(np.diff(yv) >= -1e-9):
            return (">2035", float(yv[-1]))

    idx = int(np.argmax(vals))
    return (int(years[idx]), float(vals[idx]))


def run_prediction_all_provinces(df: pd.DataFrame) -> dict[str, pd.DataFrame]:
    """对各省、三种情景分别做情景投射；汇总达峰年份。"""
    results: dict[str, pd.DataFrame] = {}
    predict_years = list(config.PREDICT_YEARS)

    for scen_name, params in config.SCENARIOS.items():
        rows = []
        for prov in config.PROVINCES:
            proj = scenario_projection(df, prov, params, base_year=2022, periods=len(predict_years))
            hist = df[df["province"] == prov].sort_values("year")
            hist_s = pd.Series(hist["co2"].values, index=hist["year"].values.astype(int))
            full = pd.concat([hist_s, proj])
            full = full[~full.index.duplicated(keep="last")].sort_index()
            peak_year, peak_val = predict_peak_year(full)
            fc_list = [float(proj.get(y, np.nan)) for y in predict_years]
            rows.append({
                "province": prov, "peak_year": peak_year,
                "peak_value": peak_val, "forecast": fc_list,
            })
        results[scen_name] = pd.DataFrame(rows)

    return results


def evaluate_model(actual: pd.Series | np.ndarray, predicted: pd.Series | np.ndarray) -> dict[str, float]:
    """MAE, RMSE, MAPE(%), R2。"""
    a = np.asarray(actual, dtype=float).reshape(-1)
    p = np.asarray(predicted, dtype=float).reshape(-1)
    mask = np.isfinite(a) & np.isfinite(p)
    a, p = a[mask], p[mask]
    if len(a) == 0:
        return {"MAE": float("nan"), "RMSE": float("nan"), "MAPE": float("nan"), "R2": float("nan")}

    mae = float(np.mean(np.abs(a - p)))
    rmse = float(np.sqrt(mean_squared_error(a, p)) if _HAS_SKLEARN else np.sqrt(np.mean((a - p) ** 2)))
    with np.errstate(divide="ignore", invalid="ignore"):
        mape = float(np.mean(np.abs((a - p) / np.where(np.abs(a) < 1e-12, np.nan, a)))) * 100.0
    if not np.isfinite(mape):
        mape = float("nan")
    if _HAS_SKLEARN:
        r2 = float(r2_score(a, p))
    else:
        ss_res = float(np.sum((a - p) ** 2))
        ss_tot = float(np.sum((a - np.mean(a)) ** 2))
        r2 = 1.0 - ss_res / ss_tot if ss_tot > 0 else float("nan")

    return {"MAE": mae, "RMSE": rmse, "MAPE": mape, "R2": r2}


if __name__ == "__main__":
    panel_path = config.DATA_PROCESSED / "panel_data.csv"
    dfp = pd.read_csv(panel_path)

    test_provinces = ["北京", "广东", "四川"]
    print("=== Prophet / LSTM / 组合（示例三省）===")
    for pv in test_provinces:
        ser = dfp[dfp["province"] == pv].set_index("year")["co2"].sort_index()
        print(f"\\n[{pv}] Prophet 前3年预测:\\n", prophet_forecast(ser, periods=13).head(3))
        print(f"[{pv}] LSTM 前3年预测:\\n", lstm_forecast(ser, periods=13, epochs=80).head(3))
        print(f"[{pv}] 组合（默认0.5/0.5）前3年:\\n", combined_forecast(ser, periods=13).head(3))
        print(f"[{pv}] 组合（CV权重）前3年:\\n", combined_forecast(ser, periods=13, auto_cv=True).head(3))

    print("\\n=== 情景投射（北京，基准情景）===")
    scen0 = config.SCENARIOS["基准情景"]
    proj_bj = scenario_projection(dfp, "北京", scen0)
    print(proj_bj.head())

    print("\\n=== 达峰年（北京全路径）===")
    hist_bj = dfp[dfp["province"] == "北京"].sort_values("year")
    hist_s = pd.Series(hist_bj["co2"].values, index=hist_bj["year"].astype(int))
    full_bj = pd.concat([hist_s, proj_bj])
    full_bj = full_bj[~full_bj.index.duplicated(keep="last")].sort_index()
    print("peak:", predict_peak_year(full_bj))

    print("\\n=== 模型评估（伪示例：用后一年近似）===")
    y_a = ser.iloc[-5:].values
    y_p = ser.iloc[-5:].values * 1.02
    print(evaluate_model(y_a, y_p))

    print("\\n=== run_prediction_all_provinces 仅汇总行数（全省）===")
    all_res = run_prediction_all_provinces(dfp)
    for k, v in all_res.items():
        print(k, v.shape)`,
  },
  {
    name: "visualization.py",
    path: "src/visualization.py",
    description: "可视化",
    lines: 441,
    content: `"""可视化模块：12 张核心图表，覆盖时空格局、统计建模与预测结果。"""

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import rcParams
import matplotlib.ticker as mticker

import config

rcParams["font.sans-serif"] = ["SimHei", "Microsoft YaHei", "DejaVu Sans"]
rcParams["axes.unicode_minus"] = False

SAVE_DIR = config.FIGURES_DIR
DPI = config.DPI
REGION_COLORS = config.REGION_COLORS
SCENARIO_COLORS = config.SCENARIO_COLORS


def _savefig(fig, name: str):
    path = SAVE_DIR / f"{name}.png"
    fig.savefig(path, dpi=DPI, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print(f"  [saved] {path}")
    return str(path)


# =====================================================================
# 1. 碳排放时间趋势（全国+四大区域）
# =====================================================================

def plot_time_trend(trend_df: pd.DataFrame) -> str:
    """折线图：全国及四大区域碳排放总量"""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.plot(trend_df["year"], trend_df["全国"] / 1e4, "k-o", markersize=3,
            linewidth=2, label="全国", zorder=5)
    for region in ["东部", "中部", "西部", "东北"]:
        if region in trend_df.columns:
            ax.plot(trend_df["year"], trend_df[region] / 1e4, "-",
                    color=REGION_COLORS[region], linewidth=1.5, label=region)
    ax.set_xlabel("年份", fontsize=12)
    ax.set_ylabel("碳排放总量（万吨 CO₂ × 10⁴）", fontsize=12)
    ax.set_title("中国碳排放总量时间趋势（1997—2022）", fontsize=14, fontweight="bold")
    ax.legend(fontsize=10, loc="upper left")
    ax.grid(alpha=0.3)
    return _savefig(fig, "01_time_trend")


# =====================================================================
# 2. 核密度动态演化图
# =====================================================================

def plot_kernel_density(kde_dict: dict) -> str:
    """多年份核密度曲线叠加"""
    fig, ax = plt.subplots(figsize=(9, 5))
    cmap = plt.cm.viridis
    years = sorted(kde_dict.keys())
    for i, yr in enumerate(years):
        d = kde_dict[yr]
        if len(d["x"]) == 0:
            continue
        color = cmap(i / max(len(years) - 1, 1))
        ax.plot(d["x"], d["y"], linewidth=2, color=color, label=f"{yr}年")
        ax.fill_between(d["x"], d["y"], alpha=0.08, color=color)
    ax.set_xlabel("碳排放量（万吨 CO₂）", fontsize=12)
    ax.set_ylabel("概率密度", fontsize=12)
    ax.set_title("省域碳排放核密度动态演化", fontsize=14, fontweight="bold")
    ax.legend(fontsize=9)
    ax.grid(alpha=0.3)
    return _savefig(fig, "02_kernel_density")


# =====================================================================
# 3. Dagum 基尼系数分解堆叠面积图
# =====================================================================

def plot_dagum_gini(gini_df: pd.DataFrame) -> str:
    """区域内(Gw)、区域间净差距(Gnb)、超变密度(Gt) 堆叠面积"""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 5), gridspec_kw={"width_ratios": [1.2, 1]})
    ax1.plot(gini_df["year"], gini_df["G"], "k-o", markersize=3, linewidth=2, label="总基尼")
    ax1.set_ylabel("基尼系数", fontsize=11)
    ax1.set_xlabel("年份", fontsize=11)
    ax1.set_title("总基尼系数变化趋势", fontsize=13, fontweight="bold")
    ax1.legend()
    ax1.grid(alpha=0.3)

    ax2.stackplot(gini_df["year"],
                  gini_df["Gw_share"], gini_df["Gnb_share"], gini_df["Gt_share"],
                  labels=["区域内差距", "区域间净差距", "超变密度"],
                  colors=["#3498db", "#e74c3c", "#2ecc71"], alpha=0.75)
    ax2.set_ylabel("贡献份额", fontsize=11)
    ax2.set_xlabel("年份", fontsize=11)
    ax2.set_title("Dagum 基尼分解贡献结构", fontsize=13, fontweight="bold")
    ax2.legend(loc="upper right", fontsize=9)
    ax2.set_ylim(0, 1)
    ax2.grid(alpha=0.3)
    fig.tight_layout()
    return _savefig(fig, "03_dagum_gini")


# =====================================================================
# 4. Moran 散点图
# =====================================================================

def plot_moran_scatter(local_moran_df: pd.DataFrame, year: int) -> str:
    """Moran's I 散点图：z vs spatial_lag_z，四象限标注"""
    fig, ax = plt.subplots(figsize=(7.5, 7))
    quad_colors = {"HH": "#e74c3c", "LL": "#3498db", "HL": "#f39c12", "LH": "#2ecc71"}
    for q in ["HH", "LL", "HL", "LH"]:
        sub = local_moran_df[local_moran_df["quadrant"] == q]
        ax.scatter(sub["z"], sub["spatial_lag_z"], c=quad_colors[q],
                   s=60, alpha=0.8, edgecolors="white", linewidths=0.5, label=q, zorder=4)
        for _, r in sub.iterrows():
            ax.annotate(r["province"], (r["z"], r["spatial_lag_z"]),
                        fontsize=7, ha="center", va="bottom", alpha=0.7)
    ax.axhline(0, color="grey", linewidth=0.8, linestyle="--")
    ax.axvline(0, color="grey", linewidth=0.8, linestyle="--")
    z = local_moran_df["z"].values
    lag = local_moran_df["spatial_lag_z"].values
    if len(z) > 1:
        slope = np.polyfit(z, lag, 1)[0]
        xs = np.linspace(z.min(), z.max(), 50)
        ax.plot(xs, slope * xs, "k-", linewidth=1.2, alpha=0.6,
                label=f"趋势线 (斜率≈Moran's I={slope:.3f})")
    ax.set_xlabel("标准化碳排放 (z)", fontsize=12)
    ax.set_ylabel("空间滞后 (Wz)", fontsize=12)
    ax.set_title(f"Moran 散点图（{year}年）", fontsize=14, fontweight="bold")
    ax.legend(fontsize=9, loc="lower right")
    ax.grid(alpha=0.25)
    return _savefig(fig, "04_moran_scatter")


# =====================================================================
# 5. 全局 Moran's I 年度趋势
# =====================================================================

def plot_moran_trend(global_moran_df: pd.DataFrame) -> str:
    fig, ax = plt.subplots(figsize=(9, 4.5))
    sig = global_moran_df["p_value_perm"] < 0.05
    ax.plot(global_moran_df["year"], global_moran_df["moran_I"],
            "b-o", markersize=4, linewidth=1.5, label="Moran's I")
    ax.scatter(global_moran_df.loc[sig, "year"],
               global_moran_df.loc[sig, "moran_I"],
               c="red", s=30, zorder=5, label="p < 0.05")
    ax.axhline(0, color="grey", linewidth=0.8, linestyle="--")
    ax.set_xlabel("年份", fontsize=11)
    ax.set_ylabel("Moran's I", fontsize=11)
    ax.set_title("全局空间自相关年度趋势", fontsize=13, fontweight="bold")
    ax.legend(fontsize=9)
    ax.grid(alpha=0.3)
    return _savefig(fig, "05_moran_trend")


# =====================================================================
# 6. 回归系数森林图（SDM 直接/间接效应）
# =====================================================================

def plot_effects_forest(effects_detail: pd.DataFrame) -> str:
    fig, ax = plt.subplots(figsize=(9, 5.5))
    n = len(effects_detail)
    y_pos = np.arange(n)
    bar_h = 0.35
    ax.barh(y_pos + bar_h / 2, effects_detail["direct"], height=bar_h,
            color="#3498db", alpha=0.85, label="直接效应")
    ax.barh(y_pos - bar_h / 2, effects_detail["indirect"], height=bar_h,
            color="#e74c3c", alpha=0.85, label="间接效应（空间溢出）")
    ax.set_yticks(y_pos)
    ax.set_yticklabels(effects_detail["variable"], fontsize=10)
    ax.axvline(0, color="black", linewidth=0.8)
    ax.set_xlabel("效应系数", fontsize=11)
    ax.set_title("空间杜宾模型效应分解", fontsize=14, fontweight="bold")
    ax.legend(fontsize=10)
    ax.grid(axis="x", alpha=0.3)
    fig.tight_layout()
    return _savefig(fig, "06_effects_forest")


# =====================================================================
# 7. 中介效应路径图
# =====================================================================

def plot_mediation_paths(mediation_results: dict) -> str:
    mediators = list(mediation_results.keys())
    labels_map = {
        "industry_share": "产业结构",
        "rd_expenditure_yi": "研发投入",
        "energy_intensity": "能源强度",
    }
    fig, axes = plt.subplots(1, 3, figsize=(14, 4.5), sharey=True)
    for i, med in enumerate(mediators):
        r = mediation_results[med]
        vals = [r["coef_a"], r["coef_b"], r["sobel"]["indirect"], r["coef_c_prime"]]
        bar_labels = ["a (X→M)", "b (M→Y)", "a×b (间接)", "c' (直接)"]
        colors = ["#3498db", "#e67e22", "#e74c3c", "#2ecc71"]
        axes[i].bar(bar_labels, vals, color=colors, alpha=0.85, edgecolor="white")
        axes[i].set_title(f"中介：{labels_map.get(med, med)}", fontsize=11, fontweight="bold")
        axes[i].axhline(0, color="grey", linewidth=0.7)
        axes[i].grid(axis="y", alpha=0.3)
        axes[i].tick_params(axis="x", rotation=25, labelsize=8)
    axes[0].set_ylabel("回归系数", fontsize=11)
    fig.suptitle("数字经济减碳中介效应路径分析", fontsize=14, fontweight="bold", y=1.02)
    fig.tight_layout()
    return _savefig(fig, "07_mediation_paths")


# =====================================================================
# 8. 门槛效应图
# =====================================================================

def plot_threshold(threshold_result: dict, df: pd.DataFrame) -> str:
    gamma = threshold_result["gamma"]
    tvar = threshold_result["threshold_var"]
    dvar = threshold_result["dep_var"]
    fig, ax = plt.subplots(figsize=(8, 5.5))
    low = df[df[tvar] <= gamma]
    high = df[df[tvar] > gamma]
    ax.scatter(low[tvar], low[dvar], c="#3498db", s=12, alpha=0.4, label=f"{tvar} ≤ {gamma:.3f}")
    ax.scatter(high[tvar], high[dvar], c="#e74c3c", s=12, alpha=0.4, label=f"{tvar} > {gamma:.3f}")
    for sub, color in [(low, "#3498db"), (high, "#e74c3c")]:
        if len(sub) > 2:
            z = np.polyfit(sub[tvar], sub[dvar], 1)
            xs = np.linspace(sub[tvar].min(), sub[tvar].max(), 50)
            ax.plot(xs, np.polyval(z, xs), color=color, linewidth=2)
    ax.axvline(gamma, color="black", linewidth=1.2, linestyle="--",
               label=f"门槛值 γ={gamma:.3f}")
    f_str = f"{threshold_result['f_stat']:.2f}" if np.isfinite(threshold_result.get("f_stat", np.nan)) else "N/A"
    p_str = f"{threshold_result.get('p_value_bootstrap', np.nan):.3f}"
    ax.text(0.02, 0.98, f"F = {f_str}\\np(bootstrap) = {p_str}",
            transform=ax.transAxes, fontsize=9, va="top",
            bbox=dict(boxstyle="round", facecolor="wheat", alpha=0.5))
    ax.set_xlabel(tvar, fontsize=11)
    ax.set_ylabel(dvar, fontsize=11)
    ax.set_title("数字经济门槛效应", fontsize=14, fontweight="bold")
    ax.legend(fontsize=9)
    ax.grid(alpha=0.3)
    return _savefig(fig, "08_threshold")


# =====================================================================
# 9. 预测模型对比（单省示例）
# =====================================================================

def plot_forecast_comparison(province: str, hist_series: pd.Series,
                              combined_df: pd.DataFrame) -> str:
    fig, ax = plt.subplots(figsize=(10, 5))
    ax.plot(hist_series.index, hist_series.values, "ko-", markersize=3,
            linewidth=1.5, label="历史实际值")
    ax.plot(combined_df["year"], combined_df["yhat_prophet"], "b--",
            linewidth=1.2, label="Prophet", alpha=0.8)
    ax.plot(combined_df["year"], combined_df["yhat_lstm"], "r--",
            linewidth=1.2, label="LSTM", alpha=0.8)
    ax.plot(combined_df["year"], combined_df["yhat_combined"], "g-",
            linewidth=2, label="组合预测", zorder=5)
    ax.set_xlabel("年份", fontsize=11)
    ax.set_ylabel("碳排放量（万吨 CO₂）", fontsize=11)
    ax.set_title(f"{province} 碳排放预测对比", fontsize=14, fontweight="bold")
    ax.legend(fontsize=9)
    ax.grid(alpha=0.3)
    return _savefig(fig, "09_forecast_comparison")


# =====================================================================
# 10. 达峰时间热力地图
# =====================================================================

def plot_peak_year_map(prediction_results: dict) -> str:
    fig, ax = plt.subplots(figsize=(14, 8))
    scenarios = list(prediction_results.keys())
    n_scen = len(scenarios)
    all_provs = list(config.PROVINCES)
    y_pos = np.arange(len(all_provs))
    bar_h = 0.8 / n_scen

    for i, scen in enumerate(scenarios):
        df_s = prediction_results[scen]
        peak_map = dict(zip(df_s["province"], df_s["peak_year"]))
        vals = []
        for p in all_provs:
            py = peak_map.get(p, ">2035")
            vals.append(int(py) if isinstance(py, (int, np.integer)) else 2036)
        ax.barh(y_pos + i * bar_h - 0.4 + bar_h / 2, vals,
                height=bar_h, color=SCENARIO_COLORS.get(scen, "#999"),
                alpha=0.85, label=scen)

    ax.set_yticks(y_pos)
    ax.set_yticklabels(all_provs, fontsize=8)
    ax.set_xlabel("预计达峰年份", fontsize=11)
    ax.set_title("中国各省碳达峰时间预测（三情景对比）", fontsize=14, fontweight="bold")
    ax.axvline(2030, color="red", linewidth=1.5, linestyle="--", alpha=0.6, label="2030年")
    ax.legend(fontsize=9, loc="lower right")
    ax.set_xlim(2020, 2037)
    ax.grid(axis="x", alpha=0.3)
    fig.tight_layout()
    return _savefig(fig, "10_peak_year_map")


# =====================================================================
# 11. 相关性热力图
# =====================================================================

def plot_correlation_heatmap(corr_df: pd.DataFrame) -> str:
    fig, ax = plt.subplots(figsize=(10, 8))
    data = corr_df.values
    n = len(corr_df)
    im = ax.imshow(data, cmap="RdBu_r", vmin=-1, vmax=1, aspect="equal")
    labels = list(corr_df.columns)
    label_map = {
        "co2": "碳排放", "gdp": "GDP", "population": "人口", "pgdp": "人均GDP",
        "co2_pc": "人均碳排放", "co2_intensity": "碳强度", "energy_intensity": "能源强度",
        "coal_consumption": "煤炭消费", "electricity_consumption": "电力消费",
        "urbanization": "城镇化率", "industry_share": "工业占比",
        "service_share": "服务业占比", "digital_index": "数字经济指数",
        "rd_expenditure_yi": "R&D经费(亿元)", "so2_emission": "SO₂排放",
        "fiscal_revenue": "财政收入", "tech_market_turnover": "技术市场成交额",
    }
    disp_labels = [label_map.get(l, l) for l in labels]
    ax.set_xticks(range(n))
    ax.set_xticklabels(disp_labels, fontsize=8, rotation=45, ha="right")
    ax.set_yticks(range(n))
    ax.set_yticklabels(disp_labels, fontsize=8)
    for i in range(n):
        for j in range(n):
            v = data[i, j]
            color = "white" if abs(v) > 0.6 else "black"
            ax.text(j, i, f"{v:.2f}", ha="center", va="center", fontsize=6, color=color)
    fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    ax.set_title("关键变量 Pearson 相关系数矩阵", fontsize=14, fontweight="bold")
    fig.tight_layout()
    return _savefig(fig, "11_correlation_heatmap")


# =====================================================================
# 12. 稳健性检验系数对比图
# =====================================================================

def plot_robustness_comparison(comparison_table: pd.DataFrame) -> str:
    key_vars = [c for c in comparison_table.columns
                if c in config.PROVINCES or c.startswith("y_") or c == "const"
                or c in ["ln_pop", "ln_pgdp", "ln_ei", "industry_share",
                          "urbanization", "digital_index", "rd_expenditure_yi"]]
    core_vars = ["ln_pop", "ln_pgdp", "ln_ei", "industry_share",
                 "urbanization", "digital_index", "rd_expenditure_yi"]
    plot_vars = [v for v in core_vars if v in comparison_table.columns]
    if not plot_vars:
        plot_vars = list(comparison_table.columns[:7])

    fig, ax = plt.subplots(figsize=(12, 5.5))
    scenarios = list(comparison_table.index)
    n_scen = len(scenarios)
    x = np.arange(len(plot_vars))
    width = 0.8 / n_scen
    colors = ["#3498db", "#e74c3c", "#2ecc71", "#f39c12", "#9b59b6"]
    for i, scen in enumerate(scenarios):
        vals = [float(comparison_table.loc[scen, v]) if pd.notna(comparison_table.loc[scen, v]) else 0
                for v in plot_vars]
        ax.bar(x + i * width - 0.4 + width / 2, vals, width=width,
               color=colors[i % len(colors)], alpha=0.85, label=scen)
    ax.set_xticks(x)
    label_map = {"ln_pop": "ln(人口)", "ln_pgdp": "ln(人均GDP)", "ln_ei": "ln(能源强度)",
                 "industry_share": "工业占比", "urbanization": "城镇化率",
                 "digital_index": "数字经济", "rd_expenditure_yi": "R&D经费"}
    ax.set_xticklabels([label_map.get(v, v) for v in plot_vars], fontsize=9, rotation=20)
    ax.axhline(0, color="black", linewidth=0.8)
    ax.set_ylabel("回归系数", fontsize=11)
    ax.set_title("稳健性检验：多设定回归系数对比", fontsize=14, fontweight="bold")
    ax.legend(fontsize=8, loc="best")
    ax.grid(axis="y", alpha=0.3)
    fig.tight_layout()
    return _savefig(fig, "12_robustness_comparison")


# =====================================================================
# 统一入口
# =====================================================================

def generate_all_figures(eda_results: dict, spatial_results: dict,
                         panel_results: dict, prediction_results: dict,
                         df: pd.DataFrame) -> list[str]:
    """生成全部 12 张图表，返回保存路径列表"""
    print("开始生成图表...")
    paths = []
    paths.append(plot_time_trend(eda_results["time_trend"]))
    paths.append(plot_kernel_density(eda_results["kernel_density"]))
    paths.append(plot_dagum_gini(eda_results["dagum_gini"]))
    moran = eda_results["moran"]
    if not moran["local_moran_lisa"].empty:
        paths.append(plot_moran_scatter(moran["local_moran_lisa"], moran["lisa_year"]))
    paths.append(plot_moran_trend(moran["global_moran"]))
    if "sdm" in spatial_results and "direct_effects" in spatial_results["sdm"]:
        detail = spatial_results["sdm"]["direct_effects"].merge(
            spatial_results["sdm"]["indirect_effects"], on="variable"
        )
        paths.append(plot_effects_forest(detail))
    if "mediation" in panel_results:
        paths.append(plot_mediation_paths(panel_results["mediation"]))
    if "threshold" in panel_results:
        paths.append(plot_threshold(panel_results["threshold"], df))
    demo_prov = "广东"
    ser = df[df["province"] == demo_prov].set_index("year")["co2"].sort_index()
    from src.ml_prediction import combined_forecast
    comb = combined_forecast(ser, periods=13)
    paths.append(plot_forecast_comparison(demo_prov, ser, comb))
    paths.append(plot_peak_year_map(prediction_results))
    if "correlation" in eda_results and not eda_results["correlation"].empty:
        paths.append(plot_correlation_heatmap(eda_results["correlation"]))
    if "robustness" in panel_results:
        paths.append(plot_robustness_comparison(
            panel_results["robustness"]["comparison_table"]
        ))
    print(f"共生成 {len(paths)} 张图表")
    return paths`,
  },
];
