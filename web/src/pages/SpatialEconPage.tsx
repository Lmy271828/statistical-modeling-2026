import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  ScatterChart, Scatter, ZAxis, ReferenceLine, Cell,
  BarChart, Bar,
} from 'recharts'
import AnimatedSection from '../components/AnimatedSection'
import { moranGlobalData, lisaData, sdmEffects } from '../data'

const quadrantColors: Record<string, string> = {
  HH: '#ef4444',
  LL: '#3b82f6',
  LH: '#22c55e',
  HL: '#f59e0b',
}

const quadrantLabels: Record<string, string> = {
  HH: '高-高聚集',
  LL: '低-低聚集',
  LH: '低-高异质',
  HL: '高-低异质',
}

export default function SpatialEconPage() {
  return (
    <div className="px-8 py-10 max-w-6xl mx-auto">
      <AnimatedSection>
        <h1 className="text-3xl font-bold text-white mb-2">空间计量分析</h1>
        <p className="text-slate-400 mb-10">碳排放的空间自相关检验与空间杜宾模型</p>
      </AnimatedSection>

      {/* Global Moran's I */}
      <AnimatedSection delay={0.1} className="mb-12">
        <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-6">
          全局 Moran's I
        </h2>
        <div className="bg-surface-light rounded-xl border border-white/10 p-6">
          <ResponsiveContainer width="100%" height={380}>
            <LineChart data={moranGlobalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis yAxisId="left" tick={{ fill: '#94a3b8', fontSize: 12 }} domain={[0, 0.5]} label={{ value: "Moran's I", angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 12 } }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#94a3b8', fontSize: 12 }} domain={[0, 0.05]} label={{ value: 'p-value', angle: 90, position: 'insideRight', style: { fill: '#94a3b8', fontSize: 12 } }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
              <Line yAxisId="left" type="monotone" dataKey="moran_I" name="Moran's I" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} />
              <Line yAxisId="right" type="monotone" dataKey="p_value" name="p-value" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="4 3" dot={{ r: 2, fill: '#ef4444' }} />
              <ReferenceLine yAxisId="right" y={0.05} stroke="#ef4444" strokeDasharray="8 4" strokeOpacity={0.4} label={{ value: 'α=0.05', position: 'right', fill: '#ef4444', fontSize: 11 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">发现：</span>
            全局Moran's I在样本期内始终显著为正（p &lt; 0.05），说明碳排放存在显著的空间聚集效应。该值在2005—2011年间达到峰值，之后有所回落但仍保持显著。
          </p>
        </div>
      </AnimatedSection>

      {/* LISA Scatter */}
      <AnimatedSection delay={0.15} className="mb-12">
        <h2 className="text-2xl font-bold text-white border-l-4 border-accent pl-4 mb-6">
          LISA 四象限散点图（2022年）
        </h2>
        <div className="bg-surface-light rounded-xl border border-white/10 p-6">
          <div className="flex flex-wrap gap-4 mb-4">
            {Object.entries(quadrantLabels).map(([q, label]) => (
              <div key={q} className="flex items-center gap-2 text-sm text-slate-400">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: quadrantColors[q] }} />
                {label} ({q})
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={420}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 30, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="z" type="number" name="标准化碳排放"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                domain={[-2.5, 2.5]}
                label={{ value: '标准化碳排放 (z)', position: 'insideBottom', offset: -15, style: { fill: '#94a3b8', fontSize: 12 } }}
              />
              <YAxis
                dataKey="spatial_lag_z" type="number" name="空间滞后"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                domain={[-1.5, 2]}
                label={{ value: '空间滞后 (Wz)', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 12 } }}
              />
              <ZAxis range={[60, 60]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
                formatter={(value: number) => value.toFixed(3)}
                labelFormatter={(_: unknown, payload: Array<{ payload?: { province?: string } }>) => payload?.[0]?.payload?.province || ''}
              />
              <ReferenceLine x={0} stroke="#475569" strokeDasharray="4 4" />
              <ReferenceLine y={0} stroke="#475569" strokeDasharray="4 4" />
              <Scatter data={lisaData} name="省份">
                {lisaData.map((entry, i) => (
                  <Cell key={i} fill={quadrantColors[entry.quadrant] || '#666'} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">发现：</span>
            河北、山东、山西等重工业省份属于"高-高"聚集区；北京、上海等低排放区形成"低-低"聚集；海南、广西等属于"低-高"异质区，空间格局的异质性特征鲜明。
          </p>
        </div>
      </AnimatedSection>

      {/* SDM Effects */}
      <AnimatedSection delay={0.2} className="mb-12">
        <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-6">
          空间杜宾模型效应分解
        </h2>
        <div className="bg-surface-light rounded-xl border border-white/10 p-6">
          <ResponsiveContainer width="100%" height={380}>
            <BarChart data={sdmEffects} layout="vertical" margin={{ left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis dataKey="label" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }} width={70} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
                labelStyle={{ color: '#fff' }}
                formatter={(value: number) => value.toFixed(3)}
              />
              <Legend wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
              <Bar dataKey="direct" name="直接效应" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={14} />
              <Bar dataKey="indirect" name="间接效应(空间溢出)" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={14} />
              <Bar dataKey="total" name="总效应" fill="#22c55e" radius={[0, 4, 4, 0]} barSize={14} />
              <ReferenceLine x={0} stroke="#475569" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">发现：</span>
            能源强度和经济增长的间接效应（空间溢出）约占总效应的20%—30%，说明区域间的产业关联和能源贸易是碳排放空间传递的重要渠道。数字经济和R&D强度的总效应均为负，对减碳具有正向贡献。
          </p>
        </div>
      </AnimatedSection>
    </div>
  )
}
