"""全局配置参数"""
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
DPI = 300
