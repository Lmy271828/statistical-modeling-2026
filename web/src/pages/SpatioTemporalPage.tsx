import { useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import AnimatedSection from '../components/AnimatedSection'
import { trendData, giniData, kernelDensityData } from '../data'

const kdYears = Object.keys(kernelDensityData)

export default function SpatioTemporalPage() {
  const [selectedKdYear, setSelectedKdYear] = useState(kdYears[kdYears.length - 1])

  return (
    <div className="px-8 py-10 max-w-6xl mx-auto">
      <AnimatedSection>
        <h1 className="text-3xl font-bold text-white mb-2">时空格局分析</h1>
        <p className="text-slate-400 mb-10">省域碳排放的时间趋势、区域差异与空间分布演化</p>
      </AnimatedSection>

      {/* Trend Chart */}
      <AnimatedSection delay={0.1} className="mb-12">
        <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-6">
          碳排放时间趋势
        </h2>
        <div className="bg-surface-light rounded-xl border border-white/10 p-6">
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(v: number) => `${(v / 10000).toFixed(0)}万`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
                labelStyle={{ color: '#fff' }}
                formatter={(value: number) => [`${value.toLocaleString()} 万吨`, '']}
              />
              <Legend wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
              <Area type="monotone" dataKey="total" name="全国合计" stroke="#3b82f6" fill="url(#totalGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="east" name="东部" stroke="#ef4444" fill="none" strokeWidth={1.5} strokeDasharray="4 2" />
              <Area type="monotone" dataKey="central" name="中部" stroke="#22c55e" fill="none" strokeWidth={1.5} strokeDasharray="4 2" />
              <Area type="monotone" dataKey="west" name="西部" stroke="#f59e0b" fill="none" strokeWidth={1.5} strokeDasharray="4 2" />
              <Area type="monotone" dataKey="northeast" name="东北" stroke="#8b5cf6" fill="none" strokeWidth={1.5} strokeDasharray="4 2" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">发现：</span>
            1997—2022年中国碳排放总量呈先升后趋稳的倒U型特征。东部地区约在2015年前后出现拐点，中西部地区排放仍处于缓慢上升阶段，东北地区因产业转型排放有所下降。
          </p>
        </div>
      </AnimatedSection>

      {/* Dagum Gini */}
      <AnimatedSection delay={0.15} className="mb-12">
        <h2 className="text-2xl font-bold text-white border-l-4 border-accent pl-4 mb-6">
          Dagum基尼系数分解
        </h2>
        <div className="bg-surface-light rounded-xl border border-white/10 p-6">
          <ResponsiveContainer width="100%" height={380}>
            <AreaChart data={giniData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} domain={[0, 1]} tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
                labelStyle={{ color: '#fff' }}
                formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, '']}
              />
              <Legend wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
              <Area type="monotone" dataKey="Gw_share" name="区域内差距" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="Gnb_share" name="区域间净差距" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
              <Area type="monotone" dataKey="Gt_share" name="超变密度" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">发现：</span>
            区域间净差距贡献约占总基尼系数的40%—50%，表明东中西部之间的碳排放差异是总体不平等的主要来源。区域内差距贡献约30%—35%，超变密度贡献约15%—25%。
          </p>
        </div>
      </AnimatedSection>

      {/* Kernel Density */}
      <AnimatedSection delay={0.2} className="mb-12">
        <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-6">
          核密度估计演化
        </h2>
        <div className="flex gap-2 mb-4">
          {kdYears.map((yr) => (
            <button
              key={yr}
              onClick={() => setSelectedKdYear(yr)}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                selectedKdYear === yr
                  ? 'bg-primary-light text-white'
                  : 'bg-surface-light text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              {yr}年
            </button>
          ))}
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-6">
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={kernelDensityData[selectedKdYear]}>
              <defs>
                <linearGradient id="kdGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="x"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                tickFormatter={(v: number) => `${(v / 10000).toFixed(0)}万`}
                label={{ value: '碳排放量 (万吨)', position: 'insideBottomRight', offset: -5, style: { fill: '#94a3b8', fontSize: 12 } }}
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} label={{ value: '概率密度', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 12 } }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
                labelFormatter={(v: number) => `${v.toLocaleString()} 万吨`}
              />
              <Area type="monotone" dataKey="y" name="密度" stroke="#8b5cf6" fill="url(#kdGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">发现：</span>
            从1997年到2022年，省域碳排放的核密度曲线呈现明显的右移和扁平化趋势，表明整体排放水平提升、省际差异扩大。晚期出现多峰特征，反映了省份之间排放路径的分化。
          </p>
        </div>
      </AnimatedSection>
    </div>
  )
}
