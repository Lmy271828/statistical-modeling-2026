"""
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
    """
    解析 CEADS 省级碳排放 xlsx 文件。
    适配 Province_reference_CO2_emissions_1997-2022.xlsx 格式：
      - 每个年份一个 sheet（sheet 名即年份，如 "1997"）
      - Row 1: 列头，从第 3 列起为省份英文名（Beijing, Tianjin, ...）
      - Row 6: "Total apparent CO2 emissions (mt)" 行，各列为该省碳排放总量
      - 单位: Mt（百万吨），需乘以 100 转换为万吨以匹配 NBS 量纲
    同时兼容其他可能的布局（单 sheet、省份行+年份列等）。
    """
    try:
        xls = pd.ExcelFile(fpath)
    except Exception as e:
        print(f"[CEADS] 无法读取 {fpath}: {e}")
        return pd.DataFrame()

    records = []
    name_map = config.CEADS_PROVINCE_NAME_MAP
    name_map_lower = {k.lower().strip(): v for k, v in name_map.items()}

    def _map_province(raw: str) -> str | None:
        s = raw.strip()
        if s in config.PROVINCES:
            return s
        if s in name_map:
            return name_map[s]
        sl = s.lower()
        if sl in name_map_lower:
            return name_map_lower[sl]
        for k, v in name_map_lower.items():
            if k in sl or sl in k:
                return v
        return None

    # ---------- 策略 1: 每年一个 sheet（主策略） ----------
    year_sheets = []
    for sn in xls.sheet_names:
        try:
            yr = int(sn.strip())
            if config.YEAR_START <= yr <= config.YEAR_END:
                year_sheets.append((yr, sn))
        except (ValueError, TypeError):
            continue

    if year_sheets:
        print(f"[CEADS] 检测到按年份分 sheet 格式，共 {len(year_sheets)} 个年份 sheet")
        for yr, sn in year_sheets:
            df = pd.read_excel(xls, sheet_name=sn, header=None)
            if df.shape[0] < 6 or df.shape[1] < 3:
                continue

            header_row = df.iloc[0]
            prov_cols = {}
            for ci in range(2, df.shape[1]):
                raw = header_row.iloc[ci]
                if raw is None or (isinstance(raw, float) and np.isnan(raw)):
                    continue
                prov_cn = _map_province(str(raw))
                if prov_cn:
                    prov_cols[ci] = prov_cn

            if not prov_cols:
                continue

            total_row_idx = None
            for ri in range(df.shape[0]):
                cell = df.iloc[ri, 0]
                if cell is not None and "total" in str(cell).lower() and "co2" in str(cell).lower():
                    total_row_idx = ri
                    break

            if total_row_idx is None:
                for ri in range(df.shape[0]):
                    cell = df.iloc[ri, 0]
                    if cell is not None and "total" in str(cell).lower() and "emission" in str(cell).lower():
                        total_row_idx = ri
                        break

            if total_row_idx is None:
                total_row_idx = 5

            for ci, prov_cn in prov_cols.items():
                try:
                    val = df.iloc[total_row_idx, ci]
                    if val is not None and not (isinstance(val, float) and np.isnan(val)):
                        co2_mt = float(val)
                        co2_wan_ton = co2_mt * 100
                        records.append({"province": prov_cn, "year": yr, "co2": co2_wan_ton})
                except (ValueError, TypeError, IndexError):
                    continue

    # ---------- 策略 2: 单 sheet（省份为行，年份为列，或反之） ----------
    if not records:
        print("[CEADS] 未匹配年份 sheet 格式，尝试单 sheet 解析...")
        for sn in xls.sheet_names:
            sn_lower = sn.lower().strip()
            if sn_lower in ("note", "readme", "info", "说明"):
                continue
            df = pd.read_excel(xls, sheet_name=sn, header=None)
            if df.empty or df.shape[0] < 2 or df.shape[1] < 2:
                continue

            row0 = [str(v).strip() if v is not None else "" for v in df.iloc[0]]
            col0 = [str(v).strip() if v is not None else "" for v in df.iloc[:, 0]]
            yr_in_row0 = sum(1 for v in row0 if v.isdigit() and config.YEAR_START <= int(v) <= config.YEAR_END)
            yr_in_col0 = sum(1 for v in col0 if v.isdigit() and config.YEAR_START <= int(v) <= config.YEAR_END)

            if yr_in_row0 >= 5:
                year_map = {}
                for ci, v in enumerate(row0):
                    if v.isdigit():
                        y = int(v)
                        if config.YEAR_START <= y <= config.YEAR_END:
                            year_map[ci] = y
                for ri in range(1, df.shape[0]):
                    raw = str(df.iloc[ri, 0]).strip()
                    prov = _map_province(raw)
                    if not prov:
                        continue
                    for ci, y in year_map.items():
                        try:
                            records.append({"province": prov, "year": y, "co2": float(df.iloc[ri, ci])})
                        except (ValueError, TypeError):
                            pass

            elif yr_in_col0 >= 5:
                prov_map = {}
                for ci, v in enumerate(row0):
                    p = _map_province(v)
                    if p:
                        prov_map[ci] = p
                for ri in range(1, df.shape[0]):
                    raw_yr = str(df.iloc[ri, 0]).strip()
                    if not raw_yr.isdigit():
                        continue
                    y = int(raw_yr)
                    if not (config.YEAR_START <= y <= config.YEAR_END):
                        continue
                    for ci, p in prov_map.items():
                        try:
                            records.append({"province": p, "year": y, "co2": float(df.iloc[ri, ci])})
                        except (ValueError, TypeError):
                            pass

            if records:
                break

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
        print("\n" + "=" * 70)
        print("[CEADS] 自动下载失败，请手动获取数据：")
        print("  1. 访问 https://ceads.net/data/province/")
        print("  2. 下载 'Province reference CO2 emissions 1997-2022' (xlsx)")
        print("     或按年份下载各省排放清单")
        print(f"  3. 将文件放入: {ceads_dir}")
        print("  4. 重新运行本脚本")
        print("=" * 70 + "\n")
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

    print(f"\n[合并] 合并后形状: {df.shape}")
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
        print(f"[合并] 插值后仍有缺失:\n{remaining_na}")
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

    print("\n[步骤1] 采集国家统计局数据...")
    if skip_nbs:
        cache_path = config.DATA_RAW_NBS / "nbs_panel_raw.csv"
        if cache_path.exists():
            df_nbs = pd.read_csv(cache_path, encoding="utf-8-sig")
        else:
            raise FileNotFoundError(f"跳过NBS采集但缓存不存在: {cache_path}")
    else:
        df_nbs = fetch_nbs_data(cache=True)

    print(f"\n[步骤2] 加载 CEADS 碳排放数据...")
    df_ceads = load_ceads_data()

    print(f"\n[步骤3] 合并与清洗...")
    df = merge_and_clean(df_nbs, df_ceads)

    print(f"\n[步骤4] 构建派生变量...")
    df = compute_digital_economy_index(df)
    df = add_log_variables(df)

    output_path = config.DATA_PROCESSED / "panel_data.csv"
    df.to_csv(output_path, index=False, encoding="utf-8-sig")
    print(f"\n[完成] 面板数据已保存至 {output_path}")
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
    print("\n" + "=" * 40)
    print("数据概览：")
    print("=" * 40)
    print(df.describe().round(2))
    print(f"\n省份列表: {sorted(df['province'].unique())}")
    missing = df.isnull().sum()
    missing = missing[missing > 0]
    if not missing.empty:
        print(f"\n缺失情况:\n{missing}")
