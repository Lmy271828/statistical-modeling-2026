# 2026年全国大学生统计建模大赛参赛项目

> **数智赋能与绿色转型：中国省域碳排放的时空演化、驱动机制与达峰路径预测 -- 基于"十五五"规划目标的统计建模分析**

## 大赛信息

- **大赛**：2026年（第十二届）全国大学生统计建模大赛
- **主题**：服务国家战略 创新统计赋能
- **主办**：中国统计教育学会

## 研究概述

本研究围绕"十五五"规划（2026-2030）提出的碳达峰目标和数智化转型战略，基于1997-2022年中国30个省份的面板数据，综合运用空间计量、扩展STIRPAT模型、中介效应/门槛回归及LSTM-Prophet组合预测模型，系统分析省域碳排放的时空演化特征、驱动机制和达峰路径。

## 项目结构

```
├── config.py                  # 全局配置
├── requirements.txt           # 依赖清单
├── data/
│   ├── raw/                   # 原始数据
│   ├── processed/             # 清洗后数据
│   └── spatial/               # 空间权重矩阵
├── src/
│   ├── utils.py               # 工具函数与数据生成
│   ├── data_collection.py     # 数据采集与预处理
│   ├── eda.py                 # 探索性数据分析
│   ├── spatial_analysis.py    # 空间统计与计量模型
│   ├── panel_model.py         # 面板回归模型
│   ├── ml_prediction.py       # 机器学习预测
│   └── visualization.py       # 可视化
├── notebooks/
│   └── main_analysis.ipynb    # 主分析流程
├── figures/                   # 图表输出
└── report/
    └── report.md              # 研究报告
```

## 快速开始

```bash
pip install -r requirements.txt
cd notebooks
jupyter notebook main_analysis.ipynb
```

## web演示
```bash
cd web && npm install && npm run dev
```

## 方法体系

1. **时空格局刻画**：Dagum基尼系数分解 + 核密度估计 + 空间自相关(Moran's I)
2. **驱动机制识别**：扩展STIRPAT + 空间杜宾模型(SDM) + 中介效应 + 门槛回归
3. **达峰路径预测**：LSTM-Prophet组合预测 + 三情景模拟(基准/政策增强/绿色加速)

## 数据说明

项目内置了基于真实统计特征的模拟数据生成器，可直接运行全部分析流程。如需接入真实数据，替换 `data/raw/` 下的文件即可，数据接口已标准化。
