import { Link } from 'react-router-dom'
import type { TimelineEvent } from '../types'

export default function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="timeline">
      {events.map((e, i) => (
        <Link key={`${e.year}-${e.title}`} className="tl-item" to={`/artifacts/${e.artifactId}`}>
          <span className="tl-year">{e.year}</span>
          <span className="tl-dot" aria-hidden="true" />
          <span className="tl-card">
            <span className="tl-index">{String(i + 1).padStart(2, '0')}</span>
            <span className="tl-title">{e.title}</span>
            <span className="tl-text">{e.text}</span>
            <span className="tl-more">查看对应文物 →</span>
          </span>
        </Link>
      ))}
    </div>
  )
}
