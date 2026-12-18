import React from 'react'

function inlineParts(value: string): React.ReactNode[] {
  const token = /(\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g
  return value.split(token).map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/)
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">{link[1]}</a>
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) return <em key={index}>{part.slice(1, -1)}</em>
    return part
  })
}

export function NewsMarkdown({ source, className = '' }: { source: string; className?: string }) {
  const lines = (source || '').replace(/\r\n?/g, '\n').split('\n')
  return <div className={className}>
    {lines.map((line, index) => {
      const heading = line.match(/^(#{1,3})\s+(.+)$/)
      if (heading) {
        const Tag = heading[1].length === 1 ? 'h2' : heading[1].length === 2 ? 'h3' : 'h4'
        return <Tag key={index} className="mb-3 mt-6 font-serif text-xl font-semibold leading-snug">{inlineParts(heading[2])}</Tag>
      }
      if (/^>\s?/.test(line)) return <blockquote key={index} className="my-4 border-l-4 border-brand pl-4 italic text-muted">{inlineParts(line.replace(/^>\s?/, ''))}</blockquote>
      if (/^[-*]\s+/.test(line)) return <div key={index} className="my-1 flex gap-2 pl-2"><span aria-hidden="true">•</span><span>{inlineParts(line.replace(/^[-*]\s+/, ''))}</span></div>
      if (/^\d+\.\s+/.test(line)) return <div key={index} className="my-1 pl-2">{inlineParts(line)}</div>
      if (!line.trim()) return <div key={index} className="h-3" aria-hidden="true" />
      return <p key={index} className="my-3 leading-8">{inlineParts(line)}</p>
    })}
  </div>
}
