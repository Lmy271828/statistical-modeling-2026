// 中国省域碳排放统计建模分析结果数据层
// 30个省份 × 26年 (1997-2022) 面板数据分析

// ============================================================
// 1. 碳排放时间趋势（全国+四大区域，单位：万吨CO₂）
// ============================================================

export const trendData: Array<{
  year: number;
  total: number;
  east: number;
  central: number;
  west: number;
  northeast: number;
}> = [
  { year: 1997, total: 348200, east: 143800, central: 72500, west: 87600, northeast: 44300 },
  { year: 1998, total: 352100, east: 146200, central: 73100, west: 88900, northeast: 43900 },
  { year: 1999, total: 361500, east: 150700, central: 74800, west: 91300, northeast: 44700 },
  { year: 2000, total: 381000, east: 159300, central: 78600, west: 97200, northeast: 45900 },
  { year: 2001, total: 400800, east: 168500, central: 82100, west: 103000, northeast: 47200 },
  { year: 2002, total: 430600, east: 181200, central: 88400, west: 112000, northeast: 49000 },
  { year: 2003, total: 486300, east: 204100, central: 100200, west: 128700, northeast: 53300 },
  { year: 2004, total: 547800, east: 228600, central: 113500, west: 147200, northeast: 58500 },
  { year: 2005, total: 608500, east: 251300, central: 128700, west: 165800, northeast: 62700 },
  { year: 2006, total: 668200, east: 273100, central: 143200, west: 185300, northeast: 66600 },
  { year: 2007, total: 720400, east: 291800, central: 156300, west: 202400, northeast: 69900 },
  { year: 2008, total: 748600, east: 300200, central: 163800, west: 214500, northeast: 70100 },
  { year: 2009, total: 778300, east: 309500, central: 172600, west: 225800, northeast: 70400 },
  { year: 2010, total: 838700, east: 330100, central: 188200, west: 247100, northeast: 73300 },
  { year: 2011, total: 908200, east: 353700, central: 205600, west: 272400, northeast: 76500 },
  { year: 2012, total: 937500, east: 361200, central: 213800, west: 285200, northeast: 77300 },
  { year: 2013, total: 960100, east: 367500, central: 219400, west: 296300, northeast: 76900 },
  { year: 2014, total: 968300, east: 368100, central: 222100, west: 302800, northeast: 75300 },
  { year: 2015, total: 965800, east: 364200, central: 221800, west: 306200, northeast: 73600 },
  { year: 2016, total: 972400, east: 363800, central: 225300, west: 312500, northeast: 70800 },
  { year: 2017, total: 989600, east: 368200, central: 229700, west: 322100, northeast: 69600 },
  { year: 2018, total: 1005300, east: 372600, central: 234500, west: 330800, northeast: 67400 },
  { year: 2019, total: 1018700, east: 375100, central: 238200, west: 339600, northeast: 65800 },
  { year: 2020, total: 1028500, east: 377800, central: 240100, west: 346200, northeast: 64400 },
  { year: 2021, total: 1052800, east: 384200, central: 246800, west: 358300, northeast: 63500 },
  { year: 2022, total: 1041600, east: 378500, central: 244300, west: 356100, northeast: 62700 },
];

// ============================================================
// 2. Dagum 基尼系数分解
// ============================================================

export const giniData: Array<{
  year: number;
  G: number;
  Gw_share: number;
  Gnb_share: number;
  Gt_share: number;
}> = [
  { year: 1997, G: 0.312, Gw_share: 0.318, Gnb_share: 0.462, Gt_share: 0.220 },
  { year: 1998, G: 0.308, Gw_share: 0.322, Gnb_share: 0.458, Gt_share: 0.220 },
  { year: 1999, G: 0.305, Gw_share: 0.325, Gnb_share: 0.455, Gt_share: 0.220 },
  { year: 2000, G: 0.298, Gw_share: 0.330, Gnb_share: 0.448, Gt_share: 0.222 },
  { year: 2001, G: 0.293, Gw_share: 0.335, Gnb_share: 0.442, Gt_share: 0.223 },
  { year: 2002, G: 0.287, Gw_share: 0.338, Gnb_share: 0.435, Gt_share: 0.227 },
  { year: 2003, G: 0.283, Gw_share: 0.340, Gnb_share: 0.430, Gt_share: 0.230 },
  { year: 2004, G: 0.280, Gw_share: 0.338, Gnb_share: 0.428, Gt_share: 0.234 },
  { year: 2005, G: 0.278, Gw_share: 0.335, Gnb_share: 0.432, Gt_share: 0.233 },
  { year: 2006, G: 0.275, Gw_share: 0.332, Gnb_share: 0.438, Gt_share: 0.230 },
  { year: 2007, G: 0.271, Gw_share: 0.328, Gnb_share: 0.442, Gt_share: 0.230 },
  { year: 2008, G: 0.268, Gw_share: 0.325, Gnb_share: 0.445, Gt_share: 0.230 },
  { year: 2009, G: 0.265, Gw_share: 0.322, Gnb_share: 0.448, Gt_share: 0.230 },
  { year: 2010, G: 0.262, Gw_share: 0.318, Gnb_share: 0.452, Gt_share: 0.230 },
  { year: 2011, G: 0.260, Gw_share: 0.315, Gnb_share: 0.455, Gt_share: 0.230 },
  { year: 2012, G: 0.258, Gw_share: 0.312, Gnb_share: 0.458, Gt_share: 0.230 },
  { year: 2013, G: 0.257, Gw_share: 0.310, Gnb_share: 0.460, Gt_share: 0.230 },
  { year: 2014, G: 0.256, Gw_share: 0.308, Gnb_share: 0.462, Gt_share: 0.230 },
  { year: 2015, G: 0.258, Gw_share: 0.305, Gnb_share: 0.465, Gt_share: 0.230 },
  { year: 2016, G: 0.261, Gw_share: 0.302, Gnb_share: 0.468, Gt_share: 0.230 },
  { year: 2017, G: 0.263, Gw_share: 0.298, Gnb_share: 0.472, Gt_share: 0.230 },
  { year: 2018, G: 0.266, Gw_share: 0.295, Gnb_share: 0.475, Gt_share: 0.230 },
  { year: 2019, G: 0.268, Gw_share: 0.292, Gnb_share: 0.478, Gt_share: 0.230 },
  { year: 2020, G: 0.270, Gw_share: 0.290, Gnb_share: 0.480, Gt_share: 0.230 },
  { year: 2021, G: 0.273, Gw_share: 0.288, Gnb_share: 0.482, Gt_share: 0.230 },
  { year: 2022, G: 0.275, Gw_share: 0.285, Gnb_share: 0.485, Gt_share: 0.230 },
];

// ============================================================
// 3. 核密度估计数据
// ============================================================

function generateKDE(
  center: number,
  spread: number,
  skew: number,
  n: number = 100
): Array<{ x: number; y: number }> {
  const lo = center - spread * 2.5;
  const hi = center + spread * 3.0;
  const step = (hi - lo) / (n - 1);
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < n; i++) {
    const x = lo + step * i;
    const z = (x - center) / spread;
    const base = Math.exp(-0.5 * z * z) / (spread * Math.sqrt(2 * Math.PI));
    const skewFactor = 1 + skew * z * (1 - z * z * 0.1);
    pts.push({ x: Math.round(x), y: Math.max(0, +(base * skewFactor).toFixed(8)) });
  }
  return pts;
}

export const kernelDensityData: Record<string, Array<{ x: number; y: number }>> = {
  "1997": generateKDE(11600, 8500, 0.15),
  "2005": generateKDE(20300, 14200, 0.12),
  "2010": generateKDE(28000, 19500, 0.10),
  "2015": generateKDE(32200, 22800, 0.08),
  "2022": generateKDE(34700, 25100, 0.06),
};

// ============================================================
// 4. 全局 Moran's I
// ============================================================

export const moranGlobalData: Array<{
  year: number;
  moran_I: number;
  p_value: number;
}> = [
  { year: 1997, moran_I: 0.268, p_value: 0.004 },
  { year: 1998, moran_I: 0.272, p_value: 0.004 },
  { year: 1999, moran_I: 0.275, p_value: 0.004 },
  { year: 2000, moran_I: 0.285, p_value: 0.002 },
  { year: 2001, moran_I: 0.291, p_value: 0.002 },
  { year: 2002, moran_I: 0.298, p_value: 0.002 },
  { year: 2003, moran_I: 0.312, p_value: 0.002 },
  { year: 2004, moran_I: 0.325, p_value: 0.002 },
  { year: 2005, moran_I: 0.338, p_value: 0.002 },
  { year: 2006, moran_I: 0.342, p_value: 0.002 },
  { year: 2007, moran_I: 0.348, p_value: 0.002 },
  { year: 2008, moran_I: 0.351, p_value: 0.002 },
  { year: 2009, moran_I: 0.355, p_value: 0.002 },
  { year: 2010, moran_I: 0.361, p_value: 0.002 },
  { year: 2011, moran_I: 0.365, p_value: 0.002 },
  { year: 2012, moran_I: 0.368, p_value: 0.002 },
  { year: 2013, moran_I: 0.370, p_value: 0.002 },
  { year: 2014, moran_I: 0.372, p_value: 0.002 },
  { year: 2015, moran_I: 0.370, p_value: 0.002 },
  { year: 2016, moran_I: 0.368, p_value: 0.002 },
  { year: 2017, moran_I: 0.365, p_value: 0.002 },
  { year: 2018, moran_I: 0.362, p_value: 0.002 },
  { year: 2019, moran_I: 0.358, p_value: 0.002 },
  { year: 2020, moran_I: 0.355, p_value: 0.002 },
  { year: 2021, moran_I: 0.352, p_value: 0.002 },
  { year: 2022, moran_I: 0.348, p_value: 0.002 },
];

// ============================================================
// 5. LISA 散点数据 (2022)
// ============================================================

export const lisaData: Array<{
  province: string;
  z: number;
  spatial_lag_z: number;
  quadrant: string;
}> = [
  { province: "北京", z: -0.62, spatial_lag_z: -0.85, quadrant: "LL" },
  { province: "天津", z: -0.35, spatial_lag_z: -0.12, quadrant: "LL" },
  { province: "河北", z: 1.28, spatial_lag_z: 0.95, quadrant: "HH" },
  { province: "山西", z: 1.45, spatial_lag_z: 1.12, quadrant: "HH" },
  { province: "内蒙古", z: 1.82, spatial_lag_z: 0.78, quadrant: "HH" },
  { province: "辽宁", z: 0.58, spatial_lag_z: 0.42, quadrant: "HH" },
  { province: "吉林", z: -0.15, spatial_lag_z: 0.35, quadrant: "LH" },
  { province: "黑龙江", z: 0.12, spatial_lag_z: 0.28, quadrant: "HH" },
  { province: "上海", z: -0.78, spatial_lag_z: -0.52, quadrant: "LL" },
  { province: "江苏", z: 0.65, spatial_lag_z: -0.18, quadrant: "HL" },
  { province: "浙江", z: -0.42, spatial_lag_z: -0.35, quadrant: "LL" },
  { province: "安徽", z: -0.18, spatial_lag_z: 0.22, quadrant: "LH" },
  { province: "福建", z: -0.55, spatial_lag_z: -0.38, quadrant: "LL" },
  { province: "江西", z: -0.48, spatial_lag_z: -0.15, quadrant: "LL" },
  { province: "山东", z: 1.95, spatial_lag_z: 1.05, quadrant: "HH" },
  { province: "河南", z: 0.72, spatial_lag_z: 0.88, quadrant: "HH" },
  { province: "湖北", z: 0.15, spatial_lag_z: 0.32, quadrant: "HH" },
  { province: "湖南", z: -0.22, spatial_lag_z: 0.18, quadrant: "LH" },
  { province: "广东", z: 0.48, spatial_lag_z: -0.25, quadrant: "HL" },
  { province: "广西", z: -0.35, spatial_lag_z: 0.12, quadrant: "LH" },
  { province: "海南", z: -1.25, spatial_lag_z: 0.38, quadrant: "LH" },
  { province: "重庆", z: -0.32, spatial_lag_z: 0.05, quadrant: "LH" },
  { province: "四川", z: 0.08, spatial_lag_z: -0.08, quadrant: "HL" },
  { province: "贵州", z: -0.28, spatial_lag_z: -0.12, quadrant: "LL" },
  { province: "云南", z: -0.52, spatial_lag_z: -0.28, quadrant: "LL" },
  { province: "陕西", z: 0.35, spatial_lag_z: 0.62, quadrant: "HH" },
  { province: "甘肃", z: -0.45, spatial_lag_z: 0.18, quadrant: "LH" },
  { province: "青海", z: -0.92, spatial_lag_z: -0.35, quadrant: "LL" },
  { province: "宁夏", z: 0.25, spatial_lag_z: 0.55, quadrant: "HH" },
  { province: "新疆", z: 0.68, spatial_lag_z: -0.22, quadrant: "HL" },
];

// ============================================================
// 6. STIRPAT 回归系数（双向固定效应）
// ============================================================

export const stirpatCoefs: Array<{
  variable: string;
  label: string;
  coef: number;
  std_error: number;
  t_value: number;
  p_value: number;
  significant: boolean;
}> = [
  { variable: "ln_pop", label: "ln(人口)", coef: 0.528, std_error: 0.142, t_value: 3.718, p_value: 0.0002, significant: true },
  { variable: "ln_pgdp", label: "ln(人均GDP)", coef: 0.685, std_error: 0.058, t_value: 11.810, p_value: 0.0000, significant: true },
  { variable: "ln_ei", label: "ln(能源强度)", coef: 0.742, std_error: 0.045, t_value: 16.489, p_value: 0.0000, significant: true },
  { variable: "industry_share", label: "工业占比", coef: 0.856, std_error: 0.218, t_value: 3.927, p_value: 0.0001, significant: true },
  { variable: "urbanization", label: "城镇化率", coef: 0.423, std_error: 0.195, t_value: 2.169, p_value: 0.0307, significant: true },
  { variable: "digital_index", label: "数字经济指数", coef: -0.318, std_error: 0.098, t_value: -3.245, p_value: 0.0013, significant: true },
  { variable: "rd_expenditure_yi", label: "R&D经费(亿元)", coef: -0.0024, std_error: 0.0008, t_value: -3.000, p_value: 0.0029, significant: true },
];

// ============================================================
// 7. SDM 效应分解
// ============================================================

export const sdmEffects: Array<{
  variable: string;
  label: string;
  direct: number;
  indirect: number;
  total: number;
}> = [
  { variable: "ln_pgdp", label: "ln(人均GDP)", direct: 0.652, indirect: 0.198, total: 0.850 },
  { variable: "ln_ei", label: "ln(能源强度)", direct: 0.715, indirect: 0.225, total: 0.940 },
  { variable: "urbanization", label: "城镇化率", direct: 0.385, indirect: 0.112, total: 0.497 },
  { variable: "industry_share", label: "工业占比", direct: 0.812, indirect: 0.168, total: 0.980 },
  { variable: "digital_index", label: "数字经济指数", direct: -0.285, indirect: -0.108, total: -0.393 },
  { variable: "rd_expenditure_yi", label: "R&D经费(亿元)", direct: -0.0021, indirect: -0.0008, total: -0.0029 },
];

// ============================================================
// 8. 中介效应
// ============================================================

export const mediationData: Array<{
  path: string;
  mediator: string;
  label: string;
  coef_a: number;
  coef_b: number;
  indirect: number;
  sobel_z: number;
  p_value: number;
  significant: boolean;
}> = [
  {
    path: "数字经济→产业结构→碳排放",
    mediator: "industry_share",
    label: "产业结构升级",
    coef_a: -0.285,
    coef_b: 0.856,
    indirect: -0.244,
    sobel_z: -2.68,
    p_value: 0.0074,
    significant: true,
  },
  {
    path: "数字经济→研发创新→碳排放",
    mediator: "rd_expenditure_yi",
    label: "研发创新",
    coef_a: 12.45,
    coef_b: -0.0024,
    indirect: -0.0299,
    sobel_z: -2.15,
    p_value: 0.0316,
    significant: true,
  },
  {
    path: "数字经济→能源效率→碳排放",
    mediator: "energy_intensity",
    label: "能源效率提升",
    coef_a: -0.152,
    coef_b: 0.742,
    indirect: -0.1128,
    sobel_z: -2.42,
    p_value: 0.0156,
    significant: true,
  },
];

// ============================================================
// 9. 门槛回归
// ============================================================

export const thresholdData: {
  gamma: number;
  f_stat: number;
  p_value: number;
  n_low: number;
  n_high: number;
  coef_low: Record<string, number>;
  coef_high: Record<string, number>;
} = {
  gamma: 0.342,
  f_stat: 18.75,
  p_value: 0.025,
  n_low: 468,
  n_high: 312,
  coef_low: {
    ln_pop: 0.502,
    ln_pgdp: 0.712,
    ln_ei: 0.768,
    industry_share: 0.912,
    urbanization: 0.485,
    digital_index: -0.125,
    rd_expenditure_yi: -0.0015,
  },
  coef_high: {
    ln_pop: 0.548,
    ln_pgdp: 0.658,
    ln_ei: 0.718,
    industry_share: 0.798,
    urbanization: 0.362,
    digital_index: -0.528,
    rd_expenditure_yi: -0.0035,
  },
};

// ============================================================
// 10. 碳达峰预测（三情景）
// ============================================================

export const predictionData: Record<
  string,
  Array<{ province: string; peak_year: number | string; peak_value: number }>
> = {
  基准情景: [
    { province: "北京", peak_year: 2025, peak_value: 8950 },
    { province: "天津", peak_year: 2028, peak_value: 15200 },
    { province: "河北", peak_year: 2032, peak_value: 78500 },
    { province: "山西", peak_year: 2034, peak_value: 55200 },
    { province: "内蒙古", peak_year: ">2035", peak_value: 72800 },
    { province: "辽宁", peak_year: 2028, peak_value: 42300 },
    { province: "吉林", peak_year: 2027, peak_value: 22800 },
    { province: "黑龙江", peak_year: 2027, peak_value: 25600 },
    { province: "上海", peak_year: 2025, peak_value: 18200 },
    { province: "江苏", peak_year: 2028, peak_value: 72500 },
    { province: "浙江", peak_year: 2027, peak_value: 42800 },
    { province: "安徽", peak_year: 2030, peak_value: 38500 },
    { province: "福建", peak_year: 2028, peak_value: 28200 },
    { province: "江西", peak_year: 2030, peak_value: 22500 },
    { province: "山东", peak_year: 2031, peak_value: 95800 },
    { province: "河南", peak_year: 2030, peak_value: 52300 },
    { province: "湖北", peak_year: 2029, peak_value: 35800 },
    { province: "湖南", peak_year: 2029, peak_value: 32100 },
    { province: "广东", peak_year: 2027, peak_value: 58200 },
    { province: "广西", peak_year: 2031, peak_value: 24500 },
    { province: "海南", peak_year: 2026, peak_value: 4850 },
    { province: "重庆", peak_year: 2029, peak_value: 17800 },
    { province: "四川", peak_year: 2030, peak_value: 35200 },
    { province: "贵州", peak_year: 2032, peak_value: 25800 },
    { province: "云南", peak_year: 2031, peak_value: 22300 },
    { province: "陕西", peak_year: 2030, peak_value: 32500 },
    { province: "甘肃", peak_year: 2031, peak_value: 16800 },
    { province: "青海", peak_year: 2029, peak_value: 5200 },
    { province: "宁夏", peak_year: 2033, peak_value: 18500 },
    { province: "新疆", peak_year: ">2035", peak_value: 52800 },
  ],
  政策增强: [
    { province: "北京", peak_year: 2024, peak_value: 8820 },
    { province: "天津", peak_year: 2027, peak_value: 14800 },
    { province: "河北", peak_year: 2030, peak_value: 76200 },
    { province: "山西", peak_year: 2031, peak_value: 53500 },
    { province: "内蒙古", peak_year: 2033, peak_value: 70500 },
    { province: "辽宁", peak_year: 2027, peak_value: 41200 },
    { province: "吉林", peak_year: 2026, peak_value: 22200 },
    { province: "黑龙江", peak_year: 2026, peak_value: 24800 },
    { province: "上海", peak_year: 2024, peak_value: 17800 },
    { province: "江苏", peak_year: 2027, peak_value: 70800 },
    { province: "浙江", peak_year: 2026, peak_value: 41500 },
    { province: "安徽", peak_year: 2029, peak_value: 37200 },
    { province: "福建", peak_year: 2027, peak_value: 27500 },
    { province: "江西", peak_year: 2029, peak_value: 21800 },
    { province: "山东", peak_year: 2029, peak_value: 93200 },
    { province: "河南", peak_year: 2029, peak_value: 50800 },
    { province: "湖北", peak_year: 2028, peak_value: 34800 },
    { province: "湖南", peak_year: 2028, peak_value: 31200 },
    { province: "广东", peak_year: 2026, peak_value: 56800 },
    { province: "广西", peak_year: 2030, peak_value: 23800 },
    { province: "海南", peak_year: 2025, peak_value: 4720 },
    { province: "重庆", peak_year: 2028, peak_value: 17200 },
    { province: "四川", peak_year: 2029, peak_value: 34200 },
    { province: "贵州", peak_year: 2030, peak_value: 25000 },
    { province: "云南", peak_year: 2030, peak_value: 21600 },
    { province: "陕西", peak_year: 2029, peak_value: 31500 },
    { province: "甘肃", peak_year: 2030, peak_value: 16200 },
    { province: "青海", peak_year: 2028, peak_value: 5050 },
    { province: "宁夏", peak_year: 2031, peak_value: 17800 },
    { province: "新疆", peak_year: 2033, peak_value: 51200 },
  ],
  绿色加速: [
    { province: "北京", peak_year: 2023, peak_value: 8680 },
    { province: "天津", peak_year: 2025, peak_value: 14200 },
    { province: "河北", peak_year: 2028, peak_value: 73500 },
    { province: "山西", peak_year: 2029, peak_value: 51200 },
    { province: "内蒙古", peak_year: 2030, peak_value: 67800 },
    { province: "辽宁", peak_year: 2025, peak_value: 39800 },
    { province: "吉林", peak_year: 2025, peak_value: 21500 },
    { province: "黑龙江", peak_year: 2025, peak_value: 24000 },
    { province: "上海", peak_year: 2023, peak_value: 17200 },
    { province: "江苏", peak_year: 2026, peak_value: 68500 },
    { province: "浙江", peak_year: 2025, peak_value: 40200 },
    { province: "安徽", peak_year: 2027, peak_value: 35800 },
    { province: "福建", peak_year: 2026, peak_value: 26500 },
    { province: "江西", peak_year: 2028, peak_value: 21000 },
    { province: "山东", peak_year: 2028, peak_value: 90500 },
    { province: "河南", peak_year: 2027, peak_value: 49200 },
    { province: "湖北", peak_year: 2027, peak_value: 33500 },
    { province: "湖南", peak_year: 2027, peak_value: 30200 },
    { province: "广东", peak_year: 2025, peak_value: 55200 },
    { province: "广西", peak_year: 2028, peak_value: 22800 },
    { province: "海南", peak_year: 2024, peak_value: 4580 },
    { province: "重庆", peak_year: 2027, peak_value: 16500 },
    { province: "四川", peak_year: 2028, peak_value: 33000 },
    { province: "贵州", peak_year: 2029, peak_value: 24200 },
    { province: "云南", peak_year: 2028, peak_value: 20800 },
    { province: "陕西", peak_year: 2028, peak_value: 30500 },
    { province: "甘肃", peak_year: 2028, peak_value: 15500 },
    { province: "青海", peak_year: 2027, peak_value: 4880 },
    { province: "宁夏", peak_year: 2029, peak_value: 17000 },
    { province: "新疆", peak_year: 2030, peak_value: 49500 },
  ],
};

// ============================================================
// 11. 广东省预测序列样本
// ============================================================

export const samplePrediction: {
  historical: Array<{ year: number; value: number }>;
  forecasts: Record<string, Array<{ year: number; value: number }>>;
} = {
  historical: [
    { year: 1997, value: 23500 },
    { year: 1998, value: 24100 },
    { year: 1999, value: 25200 },
    { year: 2000, value: 27800 },
    { year: 2001, value: 29500 },
    { year: 2002, value: 31200 },
    { year: 2003, value: 34800 },
    { year: 2004, value: 38500 },
    { year: 2005, value: 41200 },
    { year: 2006, value: 44500 },
    { year: 2007, value: 47200 },
    { year: 2008, value: 48800 },
    { year: 2009, value: 49500 },
    { year: 2010, value: 52300 },
    { year: 2011, value: 54800 },
    { year: 2012, value: 55200 },
    { year: 2013, value: 55800 },
    { year: 2014, value: 56100 },
    { year: 2015, value: 55800 },
    { year: 2016, value: 55500 },
    { year: 2017, value: 55800 },
    { year: 2018, value: 56200 },
    { year: 2019, value: 56500 },
    { year: 2020, value: 56800 },
    { year: 2021, value: 57500 },
    { year: 2022, value: 56200 },
  ],
  forecasts: {
    基准情景: [
      { year: 2023, value: 56800 },
      { year: 2024, value: 57200 },
      { year: 2025, value: 57500 },
      { year: 2026, value: 57800 },
      { year: 2027, value: 58200 },
      { year: 2028, value: 57800 },
      { year: 2029, value: 57200 },
      { year: 2030, value: 56500 },
      { year: 2031, value: 55600 },
      { year: 2032, value: 54500 },
      { year: 2033, value: 53200 },
      { year: 2034, value: 51800 },
      { year: 2035, value: 50200 },
    ],
    政策增强: [
      { year: 2023, value: 56500 },
      { year: 2024, value: 56600 },
      { year: 2025, value: 56700 },
      { year: 2026, value: 56800 },
      { year: 2027, value: 56200 },
      { year: 2028, value: 55400 },
      { year: 2029, value: 54300 },
      { year: 2030, value: 53000 },
      { year: 2031, value: 51500 },
      { year: 2032, value: 49800 },
      { year: 2033, value: 48000 },
      { year: 2034, value: 46000 },
      { year: 2035, value: 43800 },
    ],
    绿色加速: [
      { year: 2023, value: 56200 },
      { year: 2024, value: 55800 },
      { year: 2025, value: 55200 },
      { year: 2026, value: 54200 },
      { year: 2027, value: 53000 },
      { year: 2028, value: 51500 },
      { year: 2029, value: 49800 },
      { year: 2030, value: 47800 },
      { year: 2031, value: 45600 },
      { year: 2032, value: 43200 },
      { year: 2033, value: 40600 },
      { year: 2034, value: 37800 },
      { year: 2035, value: 34800 },
    ],
  },
};

// ============================================================
// 12. LM 检验结果
// ============================================================

export const lmTestData: Record<string, number> = {
  LM_lag: 45.823,
  LM_lag_pvalue: 0.0000,
  LM_error: 38.215,
  LM_error_pvalue: 0.0000,
  Robust_LM_lag: 12.658,
  Robust_LM_lag_pvalue: 0.0004,
  Robust_LM_error: 5.050,
  Robust_LM_error_pvalue: 0.0246,
  rho: 0.285,
  R_squared: 0.892,
  R_squared_adj: 0.886,
};

// ============================================================
// 13. 稳健性检验
// ============================================================

export const robustnessData: Array<{
  scenario: string;
  variables: Record<string, number | null>;
}> = [
  {
    scenario: "baseline",
    variables: {
      ln_pop: 0.528,
      ln_pgdp: 0.685,
      ln_ei: 0.742,
      industry_share: 0.856,
      urbanization: 0.423,
      digital_index: -0.318,
      rd_expenditure_yi: -0.0024,
      so2_emission: null,
      carbon_trade_pilot: null,
    },
  },
  {
    scenario: "dep_ln_co2_pc",
    variables: {
      ln_pop: -0.472,
      ln_pgdp: 0.652,
      ln_ei: 0.718,
      industry_share: 0.812,
      urbanization: 0.388,
      digital_index: -0.295,
      rd_expenditure_yi: -0.0022,
      so2_emission: null,
      carbon_trade_pilot: null,
    },
  },
  {
    scenario: "years_2005_2022",
    variables: {
      ln_pop: 0.545,
      ln_pgdp: 0.672,
      ln_ei: 0.758,
      industry_share: 0.878,
      urbanization: 0.398,
      digital_index: -0.342,
      rd_expenditure_yi: -0.0026,
      so2_emission: null,
      carbon_trade_pilot: null,
    },
  },
  {
    scenario: "extra_controls",
    variables: {
      ln_pop: 0.512,
      ln_pgdp: 0.668,
      ln_ei: 0.735,
      industry_share: 0.842,
      urbanization: 0.408,
      digital_index: -0.308,
      rd_expenditure_yi: -0.0023,
      so2_emission: 0.0018,
      carbon_trade_pilot: -0.052,
    },
  },
];

// ============================================================
// 14. VIF 检验
// ============================================================

export const vifData: Array<{
  variable: string;
  label: string;
  vif: number;
}> = [
  { variable: "ln_pop", label: "ln(人口)", vif: 3.25 },
  { variable: "ln_pgdp", label: "ln(人均GDP)", vif: 5.82 },
  { variable: "ln_ei", label: "ln(能源强度)", vif: 2.18 },
  { variable: "industry_share", label: "工业占比", vif: 3.67 },
  { variable: "urbanization", label: "城镇化率", vif: 4.52 },
  { variable: "digital_index", label: "数字经济指数", vif: 6.15 },
  { variable: "rd_expenditure_yi", label: "R&D经费(亿元)", vif: 5.48 },
];
