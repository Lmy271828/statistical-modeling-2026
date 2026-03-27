"""可视化模块：12 张核心图表，覆盖时空格局、统计建模与预测结果。"""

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
# 4. Moran 散点图（全局空间自相关）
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
                label=f"趋势线 (斜率≈Moran\'s I={slope:.3f})")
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
    """逐年全局 Moran's I 折线 + 显著性标记"""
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
    """直接效应 + 间接效应水平条形图"""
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
    """三条中介路径的系数汇总条形图"""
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
    """散点 + 分段回归线"""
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
    ax.text(0.02, 0.98, f"F = {f_str}\np(bootstrap) = {p_str}",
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
    """历史 + Prophet/LSTM/组合预测 对比"""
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
# 10. 达峰时间热力地图（简化条形图版）
# =====================================================================

def plot_peak_year_map(prediction_results: dict) -> str:
    """三情景下各省达峰年份对比条形图"""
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
            py = peak_map.get(p, 2036)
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
    """关键变量 Pearson 相关系数热力图"""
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
    """多情景回归系数对比（分组条形）"""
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
    return paths
