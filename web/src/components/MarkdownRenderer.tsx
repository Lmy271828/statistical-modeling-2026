import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { Components } from 'react-markdown'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const components: Components = {
    h1: ({ children }) => {
      const id = typeof children === 'string' ? children : ''
      return (
        <h1 id={String(id)} className="text-3xl font-bold text-white mt-10 mb-6 pb-3 border-b border-white/10">
          {children}
        </h1>
      )
    },
    h2: ({ children }) => {
      const id = typeof children === 'string' ? children : ''
      return (
        <h2 id={String(id)} className="text-2xl font-bold text-white mt-10 mb-4 scroll-mt-8">
          {children}
        </h2>
      )
    },
    h3: ({ children }) => (
      <h3 className="text-xl font-semibold text-slate-200 mt-7 mb-3">{children}</h3>
    ),
    p: ({ children }) => (
      <p className="text-slate-300 leading-7 mb-4">{children}</p>
    ),
    strong: ({ children }) => (
      <strong className="text-white font-semibold">{children}</strong>
    ),
    a: ({ href, children }) => (
      <a href={href} className="text-primary-light hover:underline" target="_blank" rel="noreferrer">
        {children}
      </a>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-inside space-y-1.5 mb-4 text-slate-300 ml-2">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside space-y-1.5 mb-4 text-slate-300 ml-2">{children}</ol>
    ),
    li: ({ children }) => (
      <li className="text-slate-300 leading-7">{children}</li>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary-light/50 pl-4 py-1 my-4 bg-primary-light/5 rounded-r-lg">
        {children}
      </blockquote>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto my-6 rounded-lg border border-white/10">
        <table className="w-full text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-surface-lighter text-slate-300">{children}</thead>
    ),
    th: ({ children }) => (
      <th className="px-4 py-3 text-left font-medium border-b border-white/10">{children}</th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-2.5 border-b border-white/5 text-slate-400">{children}</td>
    ),
    code: ({ className, children, ...props }) => {
      const match = /language-(\w+)/.exec(className || '')
      const codeString = String(children).replace(/\n$/, '')

      if (match) {
        return (
          <div className="my-4 rounded-lg overflow-hidden border border-white/10">
            <SyntaxHighlighter
              language={match[1]}
              style={vscDarkPlus}
              customStyle={{ margin: 0, padding: '1rem', fontSize: '13px' }}
            >
              {codeString}
            </SyntaxHighlighter>
          </div>
        )
      }

      return (
        <code className="bg-surface-lighter text-primary-light px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
          {children}
        </code>
      )
    },
    hr: () => <hr className="border-white/10 my-8" />,
  }

  return (
    <div className={`prose-custom ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
