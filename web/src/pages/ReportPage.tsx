import { useState, useEffect, useRef } from 'react'
import MarkdownRenderer from '../components/MarkdownRenderer'
import { reportMarkdown } from '../data'

interface TocItem {
  id: string
  text: string
  level: number
}

function extractToc(md: string): TocItem[] {
  const lines = md.split('\n')
  const toc: TocItem[] = []
  for (const line of lines) {
    const match = line.match(/^(#{1,3})\s+(.+)/)
    if (match) {
      toc.push({
        id: match[2],
        text: match[2],
        level: match[1].length,
      })
    }
  }
  return toc
}

export default function ReportPage() {
  const [toc] = useState(() => extractToc(reportMarkdown))
  const [activeId, setActiveId] = useState('')
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        }
      },
      { rootMargin: '-80px 0px -70% 0px', threshold: 0 }
    )

    const headings = contentRef.current?.querySelectorAll('h1[id], h2[id], h3[id]')
    headings?.forEach((h) => observer.observe(h))

    return () => observer.disconnect()
  }, [])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="flex">
      {/* Content */}
      <div ref={contentRef} className="flex-1 px-8 py-10 max-w-4xl mx-auto">
        <div className="mb-8">
          <span className="text-xs text-primary-light font-medium tracking-wider">研究报告</span>
        </div>
        <MarkdownRenderer content={reportMarkdown} />
      </div>

      {/* Floating TOC */}
      <div className="hidden xl:block w-64 shrink-0">
        <div className="sticky top-8 py-10 pr-6">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 pl-4">目录</p>
          <nav className="space-y-0.5 max-h-[calc(100vh-120px)] overflow-y-auto">
            {toc.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`block w-full text-left text-xs py-1.5 transition-colors border-l-2 ${
                  activeId === item.id
                    ? 'border-primary-light text-primary-light'
                    : 'border-transparent text-slate-500 hover:text-slate-300 hover:border-white/20'
                }`}
                style={{ paddingLeft: `${(item.level - 1) * 12 + 16}px` }}
              >
                <span className="line-clamp-1">{item.text}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </div>
  )
}
