import { useCallback, useEffect, useMemo, useState } from 'react'
import { getArtifact, getArtifacts, getMeta, getTimeline } from './api'
import ArtifactDetail from './components/ArtifactDetail'
import ArtifactGrid from './components/ArtifactGrid'
import AskPanel from './components/AskPanel'
import Header from './components/Header'
import Hero from './components/Hero'
import Timeline from './components/Timeline'
import type { Artifact, ArtifactSummary, SiteMeta, TimelineEvent } from './types'

interface AskRequest {
  id: number
  text: string
}

export default function App() {
  const [meta, setMeta] = useState<SiteMeta | null>(null)
  const [artifacts, setArtifacts] = useState<ArtifactSummary[]>([])
  const [timeline, setTimeline] = useState<TimelineEvent[]>([])
  const [error, setError] = useState<string | null>(null)

  const [activeArtifact, setActiveArtifact] = useState<Artifact | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [focusSource, setFocusSource] = useState<string | null>(null)
  const [askRequest, setAskRequest] = useState<AskRequest | null>(null)

  const load = useCallback(() => {
    setError(null)
    Promise.all([getMeta(), getArtifacts(), getTimeline()])
      .then(([m, a, t]) => {
        setMeta(m)
        setArtifacts(a)
        setTimeline(t)
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : '加载失败'))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const openArtifact = useCallback((id: string, sourceId?: string) => {
    setActiveArtifact(null)
    setFocusSource(sourceId ?? null)
    setDetailLoading(true)
    getArtifact(id)
      .then((a) => {
        setActiveArtifact(a)
        setDetailLoading(false)
      })
      .catch((err: unknown) => {
        setDetailLoading(false)
        setError(err instanceof Error ? err.message : '文物详情加载失败')
      })
  }, [])

  const closeDetail = useCallback(() => {
    setActiveArtifact(null)
    setFocusSource(null)
  }, [])

  const askFromDetail = (question: string) => {
    closeDetail()
    setAskRequest({ id: Date.now(), text: question })
    requestAnimationFrame(() => document.getElementById('ask')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const nameMap = useMemo(() => new Map(artifacts.map((a) => [a.id, a.name])), [artifacts])
  const nameOf = (id: string) => nameMap.get(id) ?? id

  if (!meta && error) {
    return (
      <div className="boot-error">
        <h1>内容加载失败</h1>
        <p>{error}</p>
        <p className="boot-hint">请确认后端已启动：在 backend 目录运行 go run .（默认 http://localhost:8080）</p>
        <button className="btn btn-primary" onClick={load}>
          重新加载
        </button>
      </div>
    )
  }

  if (!meta) {
    return (
      <div className="boot-loading">
        <span className="seal">滕</span>
        <p>正在载入阁中文物……</p>
      </div>
    )
  }

  return (
    <div className="site">
      <Header title={meta.title} />
      <Hero meta={meta} />

      {error && (
        <div className="container">
          <p className="inline-error">{error}</p>
        </div>
      )}

      <main>
        <section className="section" id="timeline">
          <div className="container">
            <div className="section-head">
              <div className="section-no">壹</div>
              <div>
                <h2>阁之沿革</h2>
                <p>从永徽始建到 1989 年新阁落成，一千三百余年间屡毁屡建。点击任一时点，查看与之相关的文物与史料。</p>
              </div>
            </div>
            <Timeline events={timeline} onSelect={(id) => openArtifact(id)} />
          </div>
        </section>

        <section className="section section-alt" id="artifacts">
          <div className="container">
            <div className="section-head">
              <div className="section-no">贰</div>
              <div>
                <h2>阁中文物</h2>
                <p>文本、碑刻、建筑构件与图像。点开任一文物，可读它的故事、展开史料出处，并回到原文溯源。</p>
              </div>
            </div>
            <ArtifactGrid items={artifacts} onSelect={(id) => openArtifact(id)} />
          </div>
        </section>

        <section className="section" id="ask">
          <div className="container">
            <div className="section-head">
              <div className="section-no">叁</div>
              <div>
                <h2>向阁问史</h2>
                <p>不必登录，直接提问。回答由本地史料库检索拼装，每条结论都可点开出处，回到原典核对。</p>
              </div>
            </div>
            <AskPanel
              suggestions={meta.suggestions}
              askRequest={askRequest}
              onRequestHandled={() => setAskRequest(null)}
              onOpenArtifact={(id, sourceId) => openArtifact(id, sourceId)}
            />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <span className="brand-seal small">滕</span>
            <p className="footer-title">滕王阁 · 历史与文物</p>
            <p className="footer-sub">落霞与孤鹜齐飞，秋水共长天一色</p>
          </div>
          <p className="footer-note">{meta.disclaimer}</p>
        </div>
      </footer>

      <ArtifactDetail
        artifact={activeArtifact}
        loading={detailLoading}
        focusSourceId={focusSource}
        onClose={closeDetail}
        onAsk={askFromDetail}
        onOpenRelated={(id) => openArtifact(id)}
        nameOf={nameOf}
      />
    </div>
  )
}
