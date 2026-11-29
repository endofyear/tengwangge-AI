import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { getArtifacts, getMeta, getTimeline } from './api'
import type { ArtifactSummary, SiteMeta, TimelineEvent } from './types'

interface SiteDataValue {
  meta: SiteMeta | null
  artifacts: ArtifactSummary[]
  timeline: TimelineEvent[]
  error: string | null
  reload: () => void
}

const SiteDataContext = createContext<SiteDataValue | null>(null)

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<SiteMeta | null>(null)
  const [artifacts, setArtifacts] = useState<ArtifactSummary[]>([])
  const [timeline, setTimeline] = useState<TimelineEvent[]>([])
  const [error, setError] = useState<string | null>(null)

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

  return (
    <SiteDataContext.Provider value={{ meta, artifacts, timeline, error, reload: load }}>{children}</SiteDataContext.Provider>
  )
}

export function useSiteData(): SiteDataValue {
  const ctx = useContext(SiteDataContext)
  if (!ctx) throw new Error('useSiteData 必须在 SiteDataProvider 内使用')
  return ctx
}
