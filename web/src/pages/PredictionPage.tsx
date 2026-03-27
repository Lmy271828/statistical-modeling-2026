import { useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, ReferenceLine,
} from 'recharts'
import AnimatedSection from '../components/AnimatedSection'
import NumberCounter from '../components/NumberCounter'
import { samplePrediction, predictionData } from '../data'

const scenarioConfig = {
  baseline: { label: '基准情景', color: '#3b82f6', desc: 'GDP增速5%、碳强度年降3.5%' },
  policy: { label: '政策增强', color: '#f59e0b', desc: 'GDP增速4.5%、碳强度年降4.5%' },
  green: { label: '绿色加速', color: '#22c55e', desc: 'GDP增速4%、碳强度年降5.5%' },
} as const

type ScenarioKey = keyof typeof scenarioConfig

export default function PredictionPage() {
  const [activeScenarios, setActiveScenarios] = useState<Set<ScenarioKey>>(
    new Set(['baseline', 'policy', 'green'])
  )
  const [distributionTab, setDistributionTab] = useState<ScenarioKey>('policy')

  const toggleScenario = (key: ScenarioKey) => {
    setActiveScenarios((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        if (next.size > 1) next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  const sp = samplePrediction
  const summary = predictionData.summary[distributionTab]

  return (
    <div className="px-8 py-10 max-w-6xl mx-auto">
      <AnimatedSection>
        <h1 className="text-3xl font-bold text-white mb-2">达峰路径预测</h1>
        <p className="text-slate-400 mb-10">LSTM-Prophet组合预测与三情景碳达峰模拟</p>
      </AnimatedSection>

      {/* Sample Province Prediction */}
      <AnimatedSection delay={0.1} className="mb-12">
        <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-6">
          组合预测示例（{sp.province}）
        </h2>
        <div className="flex gap-2 mb-4">
          {(Object.entries(scenarioConfig) as [ScenarioKey, typeof scenarioConfig[ScenarioKey]][]).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => toggleScenario(key)}
              className={`px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
                activeScenarios.has(key)
                  ? 'text-white border border-white/20'
                  : 'bg-surface-light text-slate-500 border border-white/5'
              }`}
              style={activeScenarios.has(key) ? { backgroundColor: cfg.color + '20', borderColor: cfg.color + '50' } : {}}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activeScenarios.has(key) ? cfg.color : '#475569' }} />
              {cfg.label}
            </button>
          ))}
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-6">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart margin={{ top: 10, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="year" type="number"
                domain={[2010, 2035]}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                allowDuplicatedCategory={false}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                domain={[45000, 65000]}
                tickFormatter={(v: number) => `${(v / 10000).toFixed(1)}万`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
                labelStyle={{ color: '#fff' }}
                formatter={(value: number) => [`${value.toLocaleString()} 万吨`, '']}
              />
              <Legend wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
              <ReferenceLine x={2022} stroke="#475569" strokeDasharray="4 4" label={{ value: '预测起点', position: 'top', fill: '#94a3b8', fontSize: 11 }} />
              <Line data={sp.historical} dataKey="value" name="历史数据" stroke="#94a3b8" strokeWidth={2} dot={{ r: 3, fill: '#94a3b8' }} />
              {activeScenarios.has('baseline') && (
                <Line data={sp.baseline} dataKey="value" name="基准情景" stroke="#3b82f6" strokeWidth={2} strokeDasharray="6 3" dot={{ r: 2 }} />
              )}
              {activeScenarios.has('policy') && (
                <Line data={sp.policy} dataKey="value" name="政策增强" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 3" dot={{ r: 2 }} />
              )}
              {activeScenarios.has('green') && (
                <Line data={sp.green} dataKey="value" name="绿色加速" stroke="#22c55e" strokeWidth={2} strokeDasharray="6 3" dot={{ r: 2 }} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">说明：</span>
            以广东省为例展示LSTM-Prophet组合预测结果。基准情景下约2030年达峰；政策增强情景下约2027年达峰；绿色加速情景下约2024年已开始下降。
          </p>
        </div>
      </AnimatedSection>

      {/* Distribution */}
      <AnimatedSection delay={0.15} className="mb-12">
        <h2 className="text-2xl font-bold text-white border-l-4 border-accent pl-4 mb-6">
          省份达峰年份分布
        </h2>
        <div className="flex gap-2 mb-4">
          {(Object.entries(scenarioConfig) as [ScenarioKey, typeof scenarioConfig[ScenarioKey]][]).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setDistributionTab(key)}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                distributionTab === key
                  ? 'text-white'
                  : 'bg-surface-light text-slate-400 hover:text-white border border-white/10'
              }`}
              style={distributionTab === key ? { backgroundColor: cfg.color, color: '#fff' } : {}}
            >
              {cfg.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-3 mb-4">
          <div className="bg-surface-light rounded-xl border border-white/10 p-4 text-center">
            <p className="text-xs text-slate-400 mb-1">平均达峰年</p>
            <p className="text-2xl font-bold text-white"><NumberCounter value={summary.mean} decimals={1} duration={1} /></p>
          </div>
          <div className="bg-surface-light rounded-xl border border-white/10 p-4 text-center">
            <p className="text-xs text-slate-400 mb-1">中位数</p>
            <p className="text-2xl font-bold text-white"><NumberCounter value={summary.median} duration={1} /></p>
          </div>
          <div className="bg-surface-light rounded-xl border border-white/10 p-4 text-center">
            <p className="text-xs text-slate-400 mb-1">最早达峰</p>
            <p className="text-2xl font-bold text-green-400"><NumberCounter value={summary.earliest} duration={1} /></p>
          </div>
          <div className="bg-surface-light rounded-xl border border-white/10 p-4 text-center">
            <p className="text-xs text-slate-400 mb-1">最晚达峰</p>
            <p className="text-2xl font-bold text-red-400"><NumberCounter value={summary.latest} duration={1} /></p>
          </div>
        </div>

        <div className="bg-surface-light rounded-xl border border-white/10 p-6">
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={predictionData[distributionTab]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} label={{ value: '省份数', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 12 } }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
                labelStyle={{ color: '#fff' }}
                formatter={(value: number) => [`${value} 个省份`, '数量']}
              />
              <Bar dataKey="count" name="省份数量" fill={scenarioConfig[distributionTab].color} radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">说明：</span>
            {distributionTab === 'baseline' && '基准情景下，多数省份碳达峰时间在2030—2035年间，部分重工业省份可能延至2035年后。'}
            {distributionTab === 'policy' && '政策增强情景下，东部省份多在2028年前后达峰，中西部省份在2030—2032年间达峰，基本满足"十五五"规划碳达峰目标。'}
            {distributionTab === 'green' && '绿色加速情景下，所有省份在2030年前实现达峰，但对经济增速的约束较大。'}
          </p>
        </div>
      </AnimatedSection>
    </div>
  )
}
