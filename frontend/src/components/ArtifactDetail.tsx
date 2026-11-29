import { useEffect, useState } from 'react'
import ArtifactImage from './ArtifactImage'
import type { Artifact } from '../types'

interface Props {
  artifact: Artifact | null
  loading: boolean
  focusSourceId: string | null
  onClose: () => void
  onAsk: (question: string) => void
  onOpenRelated: (id: string) => void
  nameOf: (id: string) => string
}

const numerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九']

export default function ArtifactDetail({ artifact, loading, focusSourceId, onClose, onAsk, onOpenRelated, nameOf }: Props) {
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    setOpenId(focusSourceId ?? null)
  }, [artifact?.id, focusSourceId])

  useEffect(() => {
    if (!artifact) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('no-scroll')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('no-scroll')
    }
  }, [artifact, onClose])

  useEffect(() => {
    if (!openId) return
    const el = document.getElementById(`source-${openId}`)
    if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [openId])

  if (!artifact && !loading) return null

  return (
    <div className="drawer-root">
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={artifact?.name ?? '文物详情'}>
        <button className="drawer-close" onClick={onClose} aria-label="关闭">
          ×
        </button>

        {loading && !artifact && (
          <div className="drawer-loading">
            <span />
            <span />
            <span />
          </div>
        )}

        {artifact && (
          <div className="drawer-scroll">
            <header className="drawer-hero" style={{ ['--accent' as string]: artifact.accent }}>
              <ArtifactImage prompt={artifact.imagePrompt} glyph={artifact.glyph} accent={artifact.accent} size="landscape_16_9" alt={artifact.name} className="drawer-hero-img" />
              <div className="drawer-hero-veil" />
              <div className="drawer-hero-text">
                <span className="artifact-cat">{artifact.category}</span>
                <h2>{artifact.name}</h2>
                <p>{artifact.era}</p>
              </div>
            </header>

            <div className="drawer-body">
              <p className="drawer-tagline">{artifact.tagline}</p>

              <section className="detail-block">
                {artifact.intro.map((p) => (
                  <p key={p} className="detail-p">
                    {p}
                  </p>
                ))}
              </section>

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
                <h3 className="detail-h3">
                  <span>看点</span>
                  <small>三个观察角度</small>
                </h3>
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
                <h3 className="detail-h3">
                  <span>史料出处</span>
                  <small>
                    共 {artifact.sources.length} 条 · 点击展开引文与溯源链接
                  </small>
                </h3>
                <div className="source-list">
                  {artifact.sources.map((s, i) => {
                    const open = openId === s.id
                    return (
                      <div key={s.id} id={`source-${s.id}`} className={`source-item ${open ? 'open' : ''}`}>
                        <button className="source-head" onClick={() => setOpenId(open ? null : s.id)} aria-expanded={open}>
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
                              <button className="btn btn-small ghost" onClick={() => onAsk(`《${s.title}》讲了什么？`)}>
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

              {artifact.related.length > 0 && (
                <section className="detail-block">
                  <h3 className="detail-h3">
                    <span>关联文物</span>
                  </h3>
                  <div className="related-row">
                    {artifact.related.map((id) => (
                      <button key={id} className="chip" onClick={() => onOpenRelated(id)}>
                        {nameOf(id)}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
