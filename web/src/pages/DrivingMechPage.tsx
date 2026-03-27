import { useState, useEffect, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  ReferenceLine, Cell,
} from 'recharts'
import AnimatedSection from '../components/AnimatedSection'
import NumberCounter from '../components/NumberCounter'
import { stirpatCoefs, vifData, mediationData, thresholdData, robustnessData } from '../data'

export default function DrivingMechPage() {
  return (
    <div className="px-8 py-10 max-w-6xl mx-auto">
      <AnimatedSection>
        <h1 className="text-3xl font-bold text-white mb-2">驱动机制分析</h1>
        <p className="text-slate-400 mb-10">STIRPAT模型、中介效应、门槛回归与稳健性检验</p>
      </AnimatedSection>

      <STIRPATSection />
      <MediationSection />
      <ThresholdSection />
      <RobustnessSection />
    </div>
  )
}

function STIRPATSection() {
  const coloredCoefs = stirpatCoefs.map((c) => ({
    ...c,
    fill: c.coef > 0 ? '#ef4444' : '#22c55e',
  }))

  return (
    <AnimatedSection delay={0.1} className="mb-12">
      <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-6">
        STIRPAT 模型
      </h2>
      <div className="bg-surface-light rounded-xl border border-white/10 p-6">
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={coloredCoefs} layout="vertical" margin={{ left: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
            <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} domain={[-0.3, 0.9]} />
            <YAxis dataKey="label" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }} width={70} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
              labelStyle={{ color: '#fff' }}
              formatter={(value: number, name: string) => {
                if (name === '系数') return [value.toFixed(3), name]
                return [value, name]
              }}
            />
            <ReferenceLine x={0} stroke="#475569" />
            <Bar dataKey="coef" name="系数" barSize={16} radius={[0, 4, 4, 0]}>
              {coloredCoefs.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-slate-500 mt-2 text-center">注：红色为正向驱动因子，绿色为抑制因子；所有系数均在5%水平上显著</p>
      </div>

      <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
        <h3 className="text-white font-semibold text-sm mb-3">VIF多重共线性检验</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 border-b border-white/10">
                <th className="text-left py-2 px-3 font-medium">变量</th>
                <th className="text-right py-2 px-3 font-medium">VIF</th>
                <th className="text-left py-2 px-3 font-medium">判断</th>
              </tr>
            </thead>
            <tbody>
              {vifData.map((v) => (
                <tr key={v.variable} className="border-b border-white/5">
                  <td className="py-2 px-3 text-slate-300">{v.variable}</td>
                  <td className="py-2 px-3 text-right text-white font-mono">{v.vif.toFixed(2)}</td>
                  <td className="py-2 px-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/15 text-green-400">
                      {v.vif < 5 ? '正常' : v.vif < 10 ? '可接受' : '警告'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AnimatedSection>
  )
}

function MediationSection() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!isInView) return
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, 4)), 600)
    return () => clearInterval(timer)
  }, [isInView])

  const paths = mediationData.paths

  return (
    <AnimatedSection delay={0.15} className="mb-12">
      <h2 className="text-2xl font-bold text-white border-l-4 border-accent pl-4 mb-6">
        中介效应分析
      </h2>
      <div ref={ref} className="bg-surface-light rounded-xl border border-white/10 p-8">
        <svg viewBox="0 0 800 300" className="w-full" style={{ maxHeight: 300 }}>
          {/* X node */}
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: step >= 0 ? 1 : 0 }} transition={{ duration: 0.4 }}>
            <rect x="30" y="120" width="120" height="60" rx="12" fill="#1e40af" fillOpacity="0.3" stroke="#3b82f6" strokeWidth="1.5" />
            <text x="90" y="147" textAnchor="middle" fill="#93c5fd" fontSize="13" fontWeight="600">数字经济指数</text>
            <text x="90" y="167" textAnchor="middle" fill="#64748b" fontSize="11">(digital_index)</text>
          </motion.g>

          {/* Y node */}
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: step >= 0 ? 1 : 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
            <rect x="650" y="120" width="120" height="60" rx="12" fill="#dc2626" fillOpacity="0.2" stroke="#ef4444" strokeWidth="1.5" />
            <text x="710" y="147" textAnchor="middle" fill="#fca5a5" fontSize="13" fontWeight="600">碳排放</text>
            <text x="710" y="167" textAnchor="middle" fill="#64748b" fontSize="11">(ln_co2)</text>
          </motion.g>

          {/* Direct arrow */}
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: step >= 1 ? 1 : 0 }} transition={{ duration: 0.5 }}>
            <line x1="150" y1="150" x2="650" y2="150" stroke="#475569" strokeWidth="1.5" strokeDasharray="6 3" />
            <polygon points="645,146 655,150 645,154" fill="#475569" />
            <text x="400" y="142" textAnchor="middle" fill="#94a3b8" fontSize="11">直接效应: {mediationData.direct_effect}</text>
          </motion.g>

          {/* Mediator nodes and paths */}
          {paths.map((p, i) => {
            const cy = 40 + i * 100
            const mx = 390
            return (
              <motion.g key={p.id} initial={{ opacity: 0 }} animate={{ opacity: step >= i + 2 ? 1 : 0 }} transition={{ duration: 0.5 }}>
                <rect x={mx - 60} y={cy - 20} width="120" height="40" rx="10" fill="#059669" fillOpacity="0.2" stroke="#34d399" strokeWidth="1" />
                <text x={mx} y={cy + 5} textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="500">{p.mediator}</text>

                <line x1="150" y1="135" x2={mx - 60} y2={cy} stroke="#3b82f6" strokeWidth="1.5" />
                <polygon points={`${mx - 65},${cy - 4} ${mx - 55},${cy} ${mx - 65},${cy + 4}`} fill="#3b82f6" />
                <text x={240} y={cy < 150 ? 95 + i * 30 : 145 + i * 20} textAnchor="middle" fill="#60a5fa" fontSize="10">
                  a={p.a_coef}{p.a_sig}
                </text>

                <line x1={mx + 60} y1={cy} x2="650" y2="135" stroke="#ef4444" strokeWidth="1.5" />
                <polygon points="645,131 655,135 645,139" fill="#ef4444" />
                <text x={560} y={cy < 150 ? 95 + i * 30 : 145 + i * 20} textAnchor="middle" fill="#f87171" fontSize="10">
                  b={p.b_coef}{p.b_sig}
                </text>
              </motion.g>
            )
          })}
        </svg>

        <div className="grid grid-cols-3 gap-4 mt-6">
          {paths.map((p) => (
            <div key={p.id} className="bg-surface/50 rounded-lg border border-white/5 p-4">
              <p className="text-white font-medium text-sm mb-2">{p.mediator}</p>
              <div className="space-y-1 text-xs text-slate-400">
                <p>间接效应: <span className="text-white font-mono">{p.indirect}</span></p>
                <p>Sobel Z: <span className="text-white font-mono">{p.sobel_z}</span> (p={p.sobel_p})</p>
                <p>中介比例: <span className="text-white font-mono">{(p.proportion * 100).toFixed(1)}%</span></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  )
}

function ThresholdSection() {
  const td = thresholdData

  return (
    <AnimatedSection delay={0.2} className="mb-12">
      <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-6">
        门槛回归
      </h2>
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 text-center">
          <p className="text-sm text-slate-400 mb-1">门槛值 γ</p>
          <p className="text-3xl font-bold text-white"><NumberCounter value={td.gamma} decimals={3} duration={1.5} /></p>
          <p className="text-xs text-slate-500 mt-1">95% CI: [{td.ci_lower}, {td.ci_upper}]</p>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 text-center">
          <p className="text-sm text-slate-400 mb-1">F统计量</p>
          <p className="text-3xl font-bold text-white"><NumberCounter value={td.f_stat} decimals={2} duration={1.5} /></p>
          <p className="text-xs text-slate-500 mt-1">Bootstrap次数: {td.bootstrap_n}</p>
        </div>
        <div className="bg-surface-light rounded-xl border border-white/10 p-5 text-center">
          <p className="text-sm text-slate-400 mb-1">p值</p>
          <p className="text-3xl font-bold text-white"><NumberCounter value={td.p_value} decimals={3} duration={1.5} /></p>
          <p className="text-xs text-green-400 mt-1">✓ 显著 (p &lt; 0.01)</p>
        </div>
      </div>

      <div className="bg-surface-light rounded-xl border border-white/10 p-6">
        <div className="flex items-center justify-center gap-12 py-8">
          <div className="text-center">
            <div className="w-36 h-24 rounded-lg border-2 border-dashed border-slate-600 flex flex-col items-center justify-center mb-2">
              <p className="text-lg font-bold text-slate-400">{td.regime1.coef}</p>
              <p className="text-xs text-slate-500">p = {td.regime1.p}</p>
            </div>
            <p className="text-sm text-slate-400">{td.regime1.label}</p>
            <p className="text-xs text-yellow-400">不显著</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-px h-20 bg-gradient-to-b from-transparent via-primary-light to-transparent" />
            <div className="px-3 py-1.5 rounded-full bg-primary-light/20 border border-primary-light/30 text-primary-light text-sm font-medium my-2">
              γ = {td.gamma}
            </div>
            <div className="w-px h-20 bg-gradient-to-b from-transparent via-primary-light to-transparent" />
          </div>

          <div className="text-center">
            <div className="w-36 h-24 rounded-lg border-2 border-green-500/40 bg-green-500/5 flex flex-col items-center justify-center mb-2">
              <p className="text-lg font-bold text-green-400">{td.regime2.coef}</p>
              <p className="text-xs text-slate-500">p = {td.regime2.p}</p>
            </div>
            <p className="text-sm text-slate-400">{td.regime2.label}</p>
            <p className="text-xs text-green-400">显著 ***</p>
          </div>
        </div>

        <div className="bg-surface/50 rounded-lg border border-white/5 p-4 mt-2">
          <p className="text-sm text-slate-400 leading-relaxed">
            <span className="text-white font-medium">发现：</span>
            在低数字化水平下，数字经济对碳排放的影响不显著（系数 = {td.regime1.coef}，p = {td.regime1.p}）；跨越门槛 γ = {td.gamma} 后，减碳效应显著增强（系数 = {td.regime2.coef}***），表明数字经济的减碳赋能存在"门槛跨越"效应。
          </p>
        </div>
      </div>
    </AnimatedSection>
  )
}

function RobustnessSection() {
  return (
    <AnimatedSection delay={0.25} className="mb-12">
      <h2 className="text-2xl font-bold text-white border-l-4 border-accent pl-4 mb-6">
        稳健性检验
      </h2>
      <div className="bg-surface-light rounded-xl border border-white/10 p-6">
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={robustnessData} margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="variable" tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 13 }}
              labelStyle={{ color: '#fff' }}
              formatter={(value: number) => value.toFixed(3)}
            />
            <Legend wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
            <ReferenceLine y={0} stroke="#475569" />
            <Bar dataKey="baseline" name="基准回归" fill="#3b82f6" barSize={12} radius={[4, 4, 0, 0]} />
            <Bar dataKey="per_capita_dv" name="人均碳排放" fill="#8b5cf6" barSize={12} radius={[4, 4, 0, 0]} />
            <Bar dataKey="sub_sample" name="子样本" fill="#22c55e" barSize={12} radius={[4, 4, 0, 0]} />
            <Bar dataKey="add_controls" name="增加控制变量" fill="#f59e0b" barSize={12} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="bg-surface-light rounded-xl border border-white/10 p-5 mt-4">
        <p className="text-sm text-slate-400 leading-relaxed">
          <span className="text-white font-medium">发现：</span>
          四种稳健性检验下各核心变量系数的方向和显著性与基准回归保持一致，验证了回归结果的稳健性。
        </p>
      </div>
    </AnimatedSection>
  )
}
