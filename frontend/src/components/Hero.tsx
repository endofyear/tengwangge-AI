import { Link } from 'react-router-dom'
import { imageUrl } from '../api'
import type { SiteMeta } from '../types'

export default function Hero({ meta }: { meta: SiteMeta }) {
  return (
    <section className="hero" id="top">
      <div className="hero-bg" style={{ backgroundImage: `url(${imageUrl(meta.heroPrompt, 'landscape_16_9')})` }} />
      <div className="hero-veil" />
      <div className="container hero-inner">
        <p className="eyebrow">江西 · 南昌 · 赣江东岸</p>
        <h1 className="hero-title">
          {meta.title}
          <span className="hero-title-en">TENGWANG PAVILION</span>
        </h1>
        <p className="hero-quote">{meta.subtitle}</p>
        <p className="hero-intro">{meta.intro}</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/artifacts">
            探索文物
          </Link>
          <Link className="btn btn-ghost" to="/timeline">
            阁之沿革
          </Link>
          <Link className="btn btn-ghost" to="/quiz">
            文史答题
          </Link>
        </div>
        <dl className="hero-stats">
          {meta.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="hero-note">{meta.disclaimer}</p>
      </div>
    </section>
  )
}
