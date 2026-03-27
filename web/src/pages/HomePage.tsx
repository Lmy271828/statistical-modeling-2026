import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import AnimatedSection, { AnimatedChild } from '../components/AnimatedSection'
import NumberCounter from '../components/NumberCounter'

const steps = [
  { num: '01', title: '数据采集', desc: 'CEADs碳排放数据库 + 国家统计局API', color: '#3b82f6' },
  { num: '02', title: '时空分析', desc: 'Dagum基尼分解 · 核密度估计 · Moran指数', color: '#8b5cf6' },
  { num: '03', title: '空间计量', desc: '空间杜宾模型 · LeSage效应分解', color: '#22c55e' },
  { num: '04', title: '机制识别', desc: '中介效应 · 门槛回归 · STIRPAT', color: '#f59e0b' },
  { num: '05', title: '达峰预测', desc: 'LSTM-Prophet组合 · 三情景模拟', color: '#ef4444' },
]

const metrics = [
  { value: 30, suffix: ' 省', label: '研究省份' },
  { value: 26, suffix: ' 年', label: '时间跨度 (1997-2022)' },
  { value: 3, suffix: ' 种', label: '预测情景' },
  { value: 780, suffix: '', label: '面板观测值' },
]

const navCards = [
  { to: '/spatiotemporal', title: '时空格局分析', desc: '碳排放时间趋势、区域差异与空间聚集特征', color: '#3b82f6' },
  { to: '/spatial', title: '空间计量分析', desc: "Moran指数、LISA聚类与空间杜宾模型", color: '#8b5cf6' },
  { to: '/mechanism', title: '驱动机制识别', desc: 'STIRPAT模型、中介效应与门槛回归', color: '#22c55e' },
  { to: '/prediction', title: '达峰路径预测', desc: 'LSTM-Prophet组合预测与情景模拟', color: '#f59e0b' },
]

export default function HomePage() {
  return (
    <div className="px-8 py-10 max-w-6xl mx-auto">
      {/* Hero */}
      <AnimatedSection className="text-center py-16">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <p className="text-primary-light text-sm font-medium tracking-wider mb-4">
            2026 全国大学生统计建模竞赛
          </p>
          <h1 className="text-5xl font-bold text-white leading-tight mb-6">
            数智赋能与
            <span className="bg-gradient-to-r from-primary-light to-accent-light bg-clip-text text-transparent">
              绿色转型
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            中国省域碳排放的时空演化、驱动机制与达峰路径预测
            <br />
            基于 1997—2022 年 30 省份面板数据的实证研究
          </p>
        </motion.div>
      </AnimatedSection>

      {/* Method Pipeline */}
      <AnimatedSection delay={0.2}>
        <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-8">
          研究方法链路
        </h2>
      </AnimatedSection>

      <AnimatedSection stagger staggerDelay={0.12} className="grid grid-cols-5 gap-3 mb-16">
        {steps.map((step, i) => (
          <AnimatedChild key={step.num}>
            <div className="relative bg-surface-light rounded-xl border border-white/10 p-5 group hover:border-white/20 transition-colors">
              <span
                className="text-xs font-bold px-2 py-1 rounded-md mb-3 inline-block"
                style={{ backgroundColor: step.color + '20', color: step.color }}
              >
                STEP {step.num}
              </span>
              <h3 className="text-white font-semibold mb-2">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              {i < steps.length - 1 && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 text-slate-600 z-10 text-lg">
                  →
                </div>
              )}
            </div>
          </AnimatedChild>
        ))}
      </AnimatedSection>

      {/* Key Metrics */}
      <AnimatedSection delay={0.1}>
        <h2 className="text-2xl font-bold text-white border-l-4 border-accent pl-4 mb-8">
          关键数据
        </h2>
      </AnimatedSection>

      <AnimatedSection stagger staggerDelay={0.1} className="grid grid-cols-4 gap-4 mb-16">
        {metrics.map((m) => (
          <AnimatedChild key={m.label}>
            <div className="bg-surface-light rounded-xl border border-white/10 p-6 text-center">
              <div className="text-4xl font-bold text-white mb-2">
                <NumberCounter value={m.value} suffix={m.suffix} duration={1.8} />
              </div>
              <p className="text-sm text-slate-400">{m.label}</p>
            </div>
          </AnimatedChild>
        ))}
      </AnimatedSection>

      {/* Navigation Cards */}
      <AnimatedSection delay={0.1}>
        <h2 className="text-2xl font-bold text-white border-l-4 border-primary-light pl-4 mb-8">
          分析模块
        </h2>
      </AnimatedSection>

      <AnimatedSection stagger staggerDelay={0.1} className="grid grid-cols-2 gap-4 mb-12">
        {navCards.map((card) => (
          <AnimatedChild key={card.to}>
            <Link to={card.to} className="block">
              <div className="bg-surface-light rounded-xl border border-white/10 p-6 hover:border-white/20 transition-all group cursor-pointer">
                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: card.color + '15' }}
                  >
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: card.color }} />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1.5 group-hover:text-primary-light transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm text-slate-400">{card.desc}</p>
                  </div>
                </div>
              </div>
            </Link>
          </AnimatedChild>
        ))}
      </AnimatedSection>
    </div>
  )
}
