import type { TimelineEvent } from '../types'

interface Props {
  events: TimelineEvent[]
  onSelect: (artifactId: string) => void
}

export default function Timeline({ events, onSelect }: Props) {
  return (
    <div className="timeline">
      {events.map((e, i) => (
        <button key={`${e.year}-${e.title}`} className="tl-item" onClick={() => onSelect(e.artifactId)}>
          <span className="tl-year">{e.year}</span>
          <span className="tl-dot" aria-hidden="true" />
          <span className="tl-card">
            <span className="tl-index">{String(i + 1).padStart(2, '0')}</span>
            <span className="tl-title">{e.title}</span>
            <span className="tl-text">{e.text}</span>
            <span className="tl-more">查看对应文物 →</span>
          </span>
        </button>
      ))}
    </div>
  )
}
