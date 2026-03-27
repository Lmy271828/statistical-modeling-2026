import { useState, useEffect } from 'react'
import CodeViewer from '../components/CodeViewer'
import { sourceFiles } from '../data'

const codeCache: Record<string, string> = {}

async function loadSourceCode(path: string): Promise<string> {
  if (codeCache[path]) return codeCache[path]
  try {
    const resp = await fetch(`/source/${path}`)
    if (resp.ok) {
      const text = await resp.text()
      codeCache[path] = text
      return text
    }
  } catch {
    // fallback to embedded placeholder
  }
  const placeholder = EMBEDDED_CODE[path] || `# ${path}\n# 文件内容可通过开发服务器代理加载`
  codeCache[path] = placeholder
  return placeholder
}

export default function SourceCodePage() {
  const [selectedFile, setSelectedFile] = useState(sourceFiles[0])
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    loadSourceCode(selectedFile.path).then((text) => {
      setCode(text)
      setLoading(false)
    })
  }, [selectedFile])

  return (
    <div className="flex h-screen">
      {/* File Tree */}
      <div className="w-64 bg-surface-light border-r border-white/5 flex flex-col shrink-0">
        <div className="px-4 py-4 border-b border-white/5">
          <h2 className="text-sm font-semibold text-white">项目源码</h2>
          <p className="text-xs text-slate-500 mt-0.5">{sourceFiles.length} 个文件</p>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {sourceFiles.map((file) => (
            <button
              key={file.path}
              onClick={() => setSelectedFile(file)}
              className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                selectedFile.path === file.path
                  ? 'bg-primary-light/10 text-primary-light border-r-2 border-primary-light'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs opacity-60">📄</span>
                <div>
                  <p className="font-mono text-xs">{file.name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{file.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Code Panel */}
      <div className="flex-1 p-6 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-slate-400 text-sm">加载中...</div>
          </div>
        ) : (
          <CodeViewer
            code={code}
            language={selectedFile.language}
            filename={selectedFile.name}
            maxHeight="calc(100vh - 100px)"
          />
        )}
      </div>
    </div>
  )
}

const EMBEDDED_CODE: Record<string, string> = {
  'config.py': `"""全局配置参数"""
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
    "A020101": "gdp",                       # 地区生产总值(亿元)
    "A020102": "gdp_primary",               # 第一产业增加值(亿元)
    "A020103": "gdp_secondary",             # 第二产业增加值(亿元)
    "A020104": "gdp_tertiary",              # 第三产业增加值(亿元)
    "A030101": "population",                # 年末常住人口(万人)
    "A030102": "pop_urban",                 # 城镇人口(万人)
    "A040101": "employment",                # 城镇单位就业人员(万人)
    "A070601": "coal_consumption",          # 煤炭消费量(万吨)
    "A070609": "electricity_consumption",   # 电力消费量(亿千瓦小时)
    "A070701": "energy_intensity_gdp",      # 单位GDP能耗(吨标准煤/万元)
    "A080101": "fiscal_revenue",            # 地方财政一般预算收入(亿元)
    "A0N0102": "rd_expenditure",            # 规模以上工业R&D经费(万元)
    "A0N0401": "patent_applications",       # 国内专利申请受理量(项)
    "A0N0601": "tech_market_turnover",      # 技术市场成交额(亿元)
    "A0C0601": "so2_emission",              # 二氧化硫排放量(万吨)
    "A0C0602": "nox_emission",              # 氮氧化物排放量(万吨)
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

# ============ 模型参数 ============
RANDOM_SEED = 42
TEST_RATIO = 0.2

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

PREDICT_YEARS = list(range(2023, 2036))`,

  'src/utils.py': `"""工具函数：统计检验、辅助计算、数据生成器"""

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

def dagum_gini_decomposition(data, value_col, group_col, year_col):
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


def entropy_weight(df, cols):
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

  'src/data_collection.py': `"""数据采集模块：CEADs碳排放数据库 + 国家统计局API"""

import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import requests
import pandas as pd
import numpy as np
import time
import config

def download_ceads_data():
    """
    下载CEADs省级碳排放数据。
    数据来源: https://www.ceads.net
    """
    print("正在下载CEADs碳排放数据...")
    # CEADs数据需要手动下载或通过API获取
    # 此处提供数据处理框架
    pass

def fetch_nbs_indicator(indicator_code, start_year, end_year):
    """
    从国家统计局API获取指标数据。
    """
    params = {
        "m": "QueryData",
        "dbcode": config.NBS_DBCODE,
        "rowcode": "reg",
        "colcode": "sj",
        "wds": f'[{{"wdcode":"zb","valuecode":"{indicator_code}"}}]',
        "dfwds": f'[{{"wdcode":"sj","valuecode":"{start_year}-{end_year}"}}]',
    }
    resp = requests.get(config.NBS_API_URL, params=params, timeout=30)
    return resp.json()

def build_panel_data():
    """
    整合多源数据，构建省域面板数据集。
    """
    print("构建面板数据集...")
    # 整合CEADs碳排放 + NBS经济社会指标
    # 计算衍生变量: 人均GDP、城镇化率、碳排放强度等
    pass`,

  'src/eda.py': `"""探索性数据分析：省域碳排放面板数据"""

import numpy as np
import pandas as pd
from scipy.stats import gaussian_kde

import config
from src.utils import dagum_gini_decomposition, build_queen_weights

VALUE_COL = "co2"

def time_trend_analysis(df, value_col=VALUE_COL):
    """全国及四大区域碳排放总量时间趋势"""
    national = df.groupby("year")[value_col].sum().reset_index()
    national = national.rename(columns={value_col: "全国"})
    by_region = df.pivot_table(
        index="year", columns="region",
        values=value_col, aggfunc="sum",
    ).reset_index()
    return national.merge(by_region, on="year", how="left")

def dagum_gini_analysis(df, value_col=VALUE_COL):
    """按四大区域对碳排放进行Dagum基尼分解"""
    return dagum_gini_decomposition(df, value_col, "region", "year")

def kernel_density_analysis(df, years_select=None, value_col=VALUE_COL, n_points=200):
    """对选定年份的碳排放做核密度估计"""
    if years_select is None:
        years_select = [config.YEAR_START, config.YEARS[len(config.YEARS)//2], config.YEAR_END]
    result = {}
    for y in sorted(set(int(y) for y in years_select)):
        vals = df.loc[df["year"] == y, value_col].dropna().values
        if len(vals) < 2:
            continue
        kde = gaussian_kde(vals)
        lo, hi = float(vals.min()), float(vals.max())
        span = hi - lo
        pad = span * 0.15 if span > 0 else 1.0
        xs = np.linspace(lo - pad, hi + pad, n_points)
        ys = kde(xs)
        result[str(y)] = {"x": xs, "y": ys}
    return result

def moran_analysis(df, W, value_col=VALUE_COL, n_perm=499, provinces=None):
    """逐年全局Moran's I与局部LISA分析"""
    if provinces is None:
        provinces = list(config.PROVINCES)
    # ... 完整实现见源码
    pass`,

  'src/spatial_analysis.py': `"""空间统计与计量分析：空间杜宾模型（SDM）"""

import numpy as np
import pandas as pd
from scipy import stats
import statsmodels.api as sm
import config

def load_spatial_weights(path=None):
    """从CSV加载Queen空间权重矩阵"""
    p = path or (config.DATA_SPATIAL / "queen_weights.csv")
    df = pd.read_csv(p, index_col=0, encoding="utf-8-sig")
    return df.loc[config.PROVINCES, config.PROVINCES].values

def lm_spatial_tests(y, X, W):
    """空间模型选择LM检验（含Robust形式）"""
    # Anselin et al. (1996)
    n = X.shape[0]
    XtX_inv = np.linalg.inv(X.T @ X)
    beta = XtX_inv @ (X.T @ y)
    e = y - X @ beta
    sig2 = (e @ e) / n
    # LM_lag, LM_error, Robust形式
    # ... 完整实现见源码
    pass

def spatial_durbin_model(df, y_col, x_cols, W, fixed_effects="twoway"):
    """空间杜宾模型的IV/2SLS近似估计"""
    # 第一阶段: Wy ~ Z (工具变量)
    # 第二阶段: y ~ Wy_hat + X + WX
    # LeSage-Pace效应分解
    # ... 完整实现见源码
    pass

def compute_effects_decomposition(beta, theta, rho, W, x_names=None):
    """LeSage & Pace效应分解: S = (I-ρW)^{-1}(β_k I + θ_k W)"""
    N = W.shape[0]
    I = np.eye(N)
    inv_term = np.linalg.inv(I - rho * W)
    rows = []
    for k, (bk, tk) in enumerate(zip(beta, theta)):
        S = inv_term @ (bk * I + tk * W)
        direct = float(np.trace(S) / N)
        total = float(S.sum(axis=1).mean())
        indirect = total - direct
        rows.append({"variable": x_names[k], "direct": direct,
                      "indirect": indirect, "total": total})
    return pd.DataFrame(rows)`,

  'src/panel_model.py': `"""面板模型：STIRPAT、中介效应、门槛回归"""

import numpy as np
import pandas as pd
import statsmodels.api as sm
from scipy import stats
import config

def stirpat_model(df, y_col="ln_co2", x_cols=None):
    """扩展STIRPAT面板固定效应模型"""
    if x_cols is None:
        x_cols = ["ln_pgdp", "ln_pop", "ln_ei",
                  "urbanization", "industry_share",
                  "digital_index", "rd_intensity"]
    # 双向固定效应估计
    # Hausman检验确认FE vs RE
    pass

def mediation_analysis(df, x_col, m_col, y_col, controls=None):
    """Baron-Kenny四步法中介效应检验"""
    # Step 1: Y ~ X + controls
    # Step 2: M ~ X + controls
    # Step 3: Y ~ X + M + controls
    # Step 4: Sobel检验
    pass

def threshold_regression(df, y_col, x_col, threshold_var, controls=None,
                          n_bootstrap=1000, grid_quantiles=(0.1, 0.9)):
    """门槛回归: 以threshold_var为门槛变量的单门槛模型"""
    # 在分位数网格上搜索最优门槛值
    # Bootstrap检验门槛显著性
    pass

def robustness_checks(df, y_col="ln_co2", x_cols=None):
    """稳健性检验: 替换因变量、子样本、增加控制变量"""
    pass`,

  'src/ml_prediction.py': `"""预测模型：LSTM-Prophet组合预测与碳达峰情景模拟"""

import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
import config

def build_lstm_model(input_shape, units=64, dropout=0.2):
    """构建LSTM神经网络"""
    # TensorFlow/Keras LSTM模型
    # 多层LSTM + Dropout + Dense
    pass

def prophet_forecast(series, periods=13):
    """Prophet时间序列预测"""
    # 分解趋势与季节性
    # 长期趋势捕捉
    pass

def combined_prediction(lstm_pred, prophet_pred, weights=None):
    """LSTM-Prophet组合预测"""
    if weights is None:
        # 交叉验证确定最优权重
        pass
    return weights[0] * lstm_pred + weights[1] * prophet_pred

def scenario_simulation(province_data, scenario_params):
    """三情景碳达峰路径模拟"""
    scenarios = {}
    for name, params in config.SCENARIOS.items():
        # 基于组合预测 + 情景参数调整
        # 计算达峰年份和路径
        pass
    return scenarios

def find_peak_year(trajectory):
    """识别碳达峰年份"""
    values = np.array(trajectory)
    peak_idx = np.argmax(values)
    return peak_idx`,
}
