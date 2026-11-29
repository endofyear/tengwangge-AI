import { Link } from 'react-router-dom'
import ArtifactImage from './ArtifactImage'
import type { ArtifactSummary } from '../types'

interface Props {
  items: ArtifactSummary[]
  fill?: boolean
}

export default function ArtifactGrid({ items, fill = false }: Props) {
  return (
    <div className={`artifact-grid ${fill ? 'fill' : ''}`}>
      {items.map((a) => (
        <Link key={a.id} className="artifact-card" to={`/artifacts/${a.id}`} style={{ ['--accent' as string]: a.accent }}>
          <div className="artifact-media">
            <ArtifactImage prompt={a.imagePrompt} glyph={a.glyph} accent={a.accent} alt={a.name} size="landscape_4_3" />
            <span className="artifact-era">{a.era}</span>
          </div>
          <div className="artifact-body">
            <span className="artifact-cat">{a.category}</span>
            <h3>{a.name}</h3>
            <p>{a.tagline}</p>
            <div className="artifact-foot">
              <span>史料 {a.sourceCount} 条</span>
              <span className={a.pending > 0 ? 'dot pending' : 'dot'}>{a.pending > 0 ? `${a.pending} 条待核校` : '已核校'}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
