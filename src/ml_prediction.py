"""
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
    Prophet = None  # type: ignore[misc, assignment]
    _HAS_PROPHET = False

try:
    import torch
    import torch.nn as nn

    _HAS_TORCH = True
except Exception:  # noqa: BLE001
    torch = None  # type: ignore[assignment]
    nn = None  # type: ignore[assignment]
    _HAS_TORCH = False

try:
    from statsmodels.tsa.arima.model import ARIMA
    from statsmodels.tsa.holtwinters import ExponentialSmoothing

    _HAS_STATSMODELS = True
except Exception:  # noqa: BLE001
    ARIMA = None  # type: ignore[assignment]
    ExponentialSmoothing = None  # type: ignore[assignment]
    _HAS_STATSMODELS = False

try:
    from sklearn.linear_model import LinearRegression
    from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

    _HAS_SKLEARN = True
except Exception:  # noqa: BLE001
    LinearRegression = None  # type: ignore[assignment]
    mean_absolute_error = mean_squared_error = r2_score = None  # type: ignore[assignment]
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
    years_hist: np.ndarray,
    y_hist: np.ndarray,
    future_years: np.ndarray,
    alpha: float = 0.35,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """线性趋势 + 简单指数平滑（水平），用于 Prophet 不可用时的回退。"""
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
        last_level = alpha * 0 + (1 - alpha) * last_level  # 未来残差未知，水平缓慢衰减
        yhat_list.append(pred)

    yhat = np.array(yhat_list, dtype=float)
    resid_std = float(np.std(resid)) if n > 1 else float(np.abs(y_hist[-1]) * 0.05 + 1e-6)
    band = 1.96 * resid_std * np.sqrt(1 + np.arange(len(future_years), dtype=float) * 0.08)
    lower = yhat - band
    upper = yhat + band
    return yhat, lower, upper


def prophet_forecast(series: pd.Series, periods: int = 13) -> pd.DataFrame:
    """
    对单省碳排放时序用 Prophet 预测；不可用时回退到线性趋势 + 指数平滑。
    返回列: year, yhat, yhat_lower, yhat_upper
    """
    s = _prepare_series(series)
    last_year = int(s.index.max())
    future_years = np.arange(last_year + 1, last_year + 1 + periods, dtype=int)

    if len(s) < 3:
        yhat = np.full(periods, float(s.iloc[-1]) if len(s) else 0.0)
        out = pd.DataFrame(
            {
                "year": future_years,
                "yhat": yhat,
                "yhat_lower": yhat * 0.95,
                "yhat_upper": yhat * 1.05,
            }
        )
        return out

    if _HAS_PROPHET:
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                df_p = pd.DataFrame(
                    {
                        "ds": pd.to_datetime(s.index.astype(str) + "-01-01"),
                        "y": s.values.astype(float),
                    }
                )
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
            out = pd.DataFrame(
                {
                    "year": future_years,
                    "yhat": yhat,
                    "yhat_lower": lower,
                    "yhat_upper": upper,
                }
            )
            return out
        except Exception:  # noqa: BLE001
            pass

    yhat, lower, upper = _linear_trend_expsmooth_forecast(
        s.index.values.astype(int), s.values.astype(float), future_years
    )
    return pd.DataFrame(
        {
            "year": future_years,
            "yhat": yhat,
            "yhat_lower": lower,
            "yhat_upper": upper,
        }
    )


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
    # 纯 numpy 指数平滑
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
    series: pd.Series,
    periods: int = 13,
    hidden_size: int = 32,
    epochs: int = 100,
) -> pd.DataFrame:
    """
    LSTM 时序预测（window=5）；torch 可用则用 PyTorch，否则 numpy 简化递归或 ARIMA/指数平滑。
    返回列: year, yhat
    """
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
    series: pd.Series,
    periods: int = 13,
    weights: dict[str, float] | None = None,
    auto_cv: bool = False,
) -> pd.DataFrame:
    """
    Prophet 与 LSTM 加权组合。
    - 默认 weights=None 且 auto_cv=False：prophet=0.5, lstm=0.5。
    - weights 显式传入：{"prophet": w, "lstm": 1-w}（若只给 prophet，lstm 自动补全）。
    - auto_cv=True：留最后 3 年做验证，网格搜索 prophet 权重。
    返回列: year, yhat_prophet, yhat_lstm, yhat_combined
    """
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
    return pd.DataFrame(
        {
            "year": future_years,
            "yhat_prophet": pf_full["yhat"].values.astype(float),
            "yhat_lstm": lf_full["yhat"].values.astype(float),
            "yhat_combined": y_comb.astype(float),
        }
    )


def scenario_projection(
    df: pd.DataFrame,
    province: str,
    scenario_params: dict,
    base_year: int = 2022,
    periods: int = 13,
) -> pd.Series:
    """
    基于 STIRPAT 简化：CO2_t = CO2_{t-1} * (1 + gdp_growth) * (1 + carbon_intensity_change)
    再乘以省份特征调整因子（基准年碳强度相对全国的位置 + 情景中的能效与非化石目标微调）。
    返回: 索引为预测年份的 CO2 序列（不含历史年）。
    """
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
        c = (
            c
            * (1.0 + gdp_g)
            * (1.0 + ci_chg)
            * province_adj
            * tech_factor
        )
        co2_path.append(c)

    return pd.Series(co2_path, index=pd.Index(years_out, name="year"), name="co2")


# 预测窗口内未出现达峰（单调不减至 2035）时使用的整型哨兵，便于排序/统计；展示时可映射为 ">2035"
PEAK_YEAR_BEYOND_HORIZON = 2036


def predict_peak_year(forecast_series: pd.Series) -> tuple[int, float]:
    """
    从预测序列识别达峰年：默认取全序列最大值对应年份。
    若 config.PREDICT_YEARS 对应子序列存在、单调非降且末年为 2035，则视为预测期内未达峰，
    返回 (PEAK_YEAR_BEYOND_HORIZON, 末值)；空序列同理。
    """
    s = forecast_series.dropna().astype(float).sort_index()
    if s.empty:
        return (PEAK_YEAR_BEYOND_HORIZON, float("nan"))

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
            return (PEAK_YEAR_BEYOND_HORIZON, float(yv[-1]))

    idx = int(np.argmax(vals))
    return (int(years[idx]), float(vals[idx]))


def run_prediction_all_provinces(
    df: pd.DataFrame,
) -> dict[str, pd.DataFrame]:
    """
    对配置中的各省、三种情景分别做情景投射；汇总达峰年份。
    返回: { 情景名: DataFrame(province, peak_year, peak_value, forecast) }
    forecast 列为与 config.PREDICT_YEARS 对齐的预测排放量列表。
    """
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
            rows.append(
                {
                    "province": prov,
                    "peak_year": peak_year,
                    "peak_value": peak_val,
                    "forecast": fc_list,
                }
            )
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
        print(f"\n[{pv}] Prophet 前3年预测:\n", prophet_forecast(ser, periods=13).head(3))
        print(f"[{pv}] LSTM 前3年预测:\n", lstm_forecast(ser, periods=13, epochs=80).head(3))
        print(f"[{pv}] 组合（默认0.5/0.5）前3年:\n", combined_forecast(ser, periods=13).head(3))
        print(f"[{pv}] 组合（CV权重）前3年:\n", combined_forecast(ser, periods=13, auto_cv=True).head(3))

    print("\n=== 情景投射（北京，基准情景）===")
    scen0 = config.SCENARIOS["基准情景"]
    proj_bj = scenario_projection(dfp, "北京", scen0)
    print(proj_bj.head())

    print("\n=== 达峰年（北京全路径）===")
    hist_bj = dfp[dfp["province"] == "北京"].sort_values("year")
    hist_s = pd.Series(hist_bj["co2"].values, index=hist_bj["year"].astype(int))
    full_bj = pd.concat([hist_s, proj_bj])
    full_bj = full_bj[~full_bj.index.duplicated(keep="last")].sort_index()
    print("peak:", predict_peak_year(full_bj))

    print("\n=== 模型评估（伪示例：用后一年近似）===")
    y_a = ser.iloc[-5:].values
    y_p = ser.iloc[-5:].values * 1.02
    print(evaluate_model(y_a, y_p))

    print("\n=== run_prediction_all_provinces 仅汇总行数（全省）===")
    all_res = run_prediction_all_provinces(dfp)
    for k, v in all_res.items():
        print(k, v.shape)
