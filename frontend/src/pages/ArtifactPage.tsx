import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getArtifact } from '../api'
import ArtifactImage from '../components/ArtifactImage'
import { useSiteData } from '../store'
import type { Artifact } from '../types'

const numerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九']

export default function ArtifactPage() {
  const { id = '' } = useParams()
  const [search] = useSearchParams()
  const sourceParam = search.get('source')
  const navigate = useNavigate()
  const { artifacts } = useSiteData()

  const [artifact, setArtifact] = useState<Artifact | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openSource, setOpenSource] = useState<string | null>(sourceParam)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    setArtifact(null)
    setOpenSource(sourceParam)
    getArtifact(id)
      .then((a) => {
        if (!cancelled) {
          setArtifact(a)
          setLoading(false)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '文物详情加载失败')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [id, sourceParam])

  const index = artifacts.findIndex((a) => a.id === id)
  const prev = index > 0 ? artifacts[index - 1] : null
  const next = index >= 0 && index < artifacts.length - 1 ? artifacts[index + 1] : null

  if (loading) {
    return (
      <div className="container page-inner">
        <div className="article-skeleton">
          <span />
          <span />
          <span />
        </div>
      </div>
    )
  }

  if (error || !artifact) {
    return (
      <div className="container page-inner">
        <div className="not-found">
          <h1>未找到这件文物</h1>
          <p>{error ?? '它可能已从展陈中撤下，或链接有误。'}</p>
          <Link className="btn btn-primary" to="/artifacts">
            返回文物列表
          </Link>
        </div>
      </div>
    )
  }

  return (
    <article className="article">
      <div className="container page-inner">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <Link to="/artifacts">文物</Link>
          <span>/</span>
          <span>{artifact.name}</span>
        </nav>
      </div>

      <header className="article-hero" style={{ ['--accent' as string]: artifact.accent }}>
        <ArtifactImage
          prompt={artifact.imagePrompt}
          glyph={artifact.glyph}
          accent={artifact.accent}
          size="landscape_16_9"
          alt={artifact.name}
          className="article-hero-img"
        />
        <div className="article-hero-veil" />
        <div className="container article-hero-text">
          <span className="artifact-cat">{artifact.category}</span>
          <h1>{artifact.name}</h1>
          <p>{artifact.era}</p>
        </div>
      </header>

      <div className="container article-body">
        <p className="article-tagline">{artifact.tagline}</p>

        <div className="article-columns">
          <div className="article-main">
            {artifact.intro.map((p) => (
              <p key={p} className="detail-p">
                {p}
              </p>
            ))}

            <section className="fact-card">
              <div>
                <span>类别 / 位置</span>
                <strong>{artifact.position}</strong>
              </div>
              <div>
                <span>一句话档案</span>
                <strong>{artifact.fact}</strong>
              </div>
            </section>

            <section className="detail-block">
              <h2 className="detail-h3">
                <span>看点</span>
                <small>三个观察角度</small>
              </h2>
              <div className="highlight-grid">
                {artifact.highlights.map((h) => (
                  <div key={h.title} className="highlight">
                    <strong>{h.title}</strong>
                    <p>{h.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="detail-block" id="sources">
              <h2 className="detail-h3">
                <span>史料出处</span>
                <small>共 {artifact.sources.length} 条 · 点击展开引文与溯源链接</small>
              </h2>
              <div className="source-list">
                {artifact.sources.map((s, i) => {
                  const open = openSource === s.id
                  return (
                    <div key={s.id} id={`source-${s.id}`} className={`source-item ${open ? 'open' : ''}`}>
                      <button className="source-head" onClick={() => setOpenSource(open ? null : s.id)} aria-expanded={open}>
                        <span className="source-no">{numerals[i] ?? i + 1}</span>
                        <span className="source-meta">
                          <strong>{s.title}</strong>
                          <small>
                            {s.author} · {s.era}
                          </small>
                        </span>
                        <span className={`status ${s.status === '已核校' ? 'ok' : 'warn'}`}>{s.status}</span>
                        <span className="chev" aria-hidden="true">
                          ›
                        </span>
                      </button>
                      {open && (
                        <div className="source-body">
                          <blockquote>{s.quote.startsWith('（') ? '本条为图像或汇编材料，无独立引文，说明见下。' : s.quote}</blockquote>
                          <p className="source-locator">定位：{s.locator}</p>
                          <p className="source-note">{s.note}</p>
                          <div className="source-actions">
                            {s.url ? (
                              <a className="btn btn-small" href={s.url} target="_blank" rel="noreferrer">
                                溯源原文 ↗
                              </a>
                            ) : (
                              <span className="btn btn-small disabled">暂无在线全文</span>
                            )}
                            <button
                              className="btn btn-small ghost"
                              onClick={() => navigate(`/ask?q=${encodeURIComponent(`《${s.title}》讲了什么？`)}`)}
                            >
                              就这条史料提问
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
              <p className="source-legend">「已核校」：引文与通行本一致；「待核校」：需回到原书核对，不宜单独引用。</p>
            </section>
          </div>

          <aside className="article-aside">
            <div className="aside-card">
              <p className="aside-title">展陈信息</p>
              <dl>
                <div>
                  <dt>时代</dt>
                  <dd>{artifact.era}</dd>
                </div>
                <div>
                  <dt>类别</dt>
                  <dd>{artifact.category}</dd>
                </div>
                <div>
                  <dt>史料</dt>
                  <dd>{artifact.sources.length} 条</dd>
                </div>
              </dl>
            </div>

            {artifact.related.length > 0 && (
              <div className="aside-card">
                <p className="aside-title">关联文物</p>
                <div className="aside-links">
                  {artifact.related.map((rid) => {
                    const r = artifacts.find((a) => a.id === rid)
                    if (!r) return null
                    return (
                      <Link key={rid} to={`/artifacts/${rid}`}>
                        {r.name} →
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            <Link className="btn btn-line btn-block" to="/artifacts">
              返回文物列表
            </Link>
          </aside>
        </div>

        <nav className="prev-next">
          {prev ? (
            <Link to={`/artifacts/${prev.id}`}>
              <small>上一件</small>
              <span>← {prev.name}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={`/artifacts/${next.id}`} className="next">
              <small>下一件</small>
              <span>{next.name} →</span>
            </Link>
          )}
        </nav>
      </div>
    </article>
  )
}
