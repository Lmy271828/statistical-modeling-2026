import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'

const navItems = [
  { to: '/', label: '首页概览', icon: '◈' },
  { to: '/spatiotemporal', label: '时空格局', icon: '◑' },
  { to: '/spatial', label: '空间计量', icon: '◎' },
  { to: '/mechanism', label: '驱动机制', icon: '⚙' },
  { to: '/prediction', label: '达峰预测', icon: '◇' },
  { to: '/code', label: '源码查看', icon: '⟨⟩' },
  { to: '/report', label: '研究报告', icon: '☰' },
]

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()

  return (
    <div className="flex min-h-screen">
      <aside className="fixed left-0 top-0 h-screen w-60 bg-surface-light border-r border-white/5 flex flex-col z-50">
        <div className="px-5 py-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary-light/20 flex items-center justify-center">
              <span className="text-primary-light text-lg">C</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">碳排放统计建模</h1>
              <p className="text-[11px] text-slate-500 mt-0.5">Statistical Modeling 2026</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-3 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
                  isActive
                    ? 'bg-primary-light/15 text-primary-light font-medium'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`
              }
            >
              <span className="text-base w-5 text-center opacity-70 group-hover:opacity-100 transition-opacity">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-white/5">
          <p className="text-[11px] text-slate-600 text-center">
            2026 统计建模竞赛
          </p>
        </div>
      </aside>

      <main className="ml-60 flex-1 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="min-h-screen"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
