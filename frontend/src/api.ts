import { askLocal } from './lib/localEngine'
import type { Artifact, ArtifactSummary, AskResult, QuizQuestion, SiteMeta, StaticBundle, TimelineEvent } from './types'

type Mode = 'probe' | 'api' | 'static'

/** probe：先试后端接口；失败后自动切到静态数据，便于 GitHub Pages 等纯静态托管。 */
let mode: Mode = 'probe'
let bundlePromise: Promise<StaticBundle> | null = null

async function callApi<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init)
  if (!res.ok) {
    let message = `请求失败（${res.status}）`
    try {
      const data = (await res.json()) as { error?: string }
      if (data?.error) message = data.error
    } catch {
      // 非 JSON 错误体：保留默认提示
    }
    throw new Error(message)
  }
  return (await res.json()) as T
}

declare global {
  interface Window {
    /** 单文件离线 demo 内联的数据包，存在时优先使用。 */
    __SITE_DATA__?: StaticBundle
  }
}

function loadBundle(): Promise<StaticBundle> {
  if (typeof window !== 'undefined' && window.__SITE_DATA__) {
    return Promise.resolve(window.__SITE_DATA__)
  }
  if (!bundlePromise) {
    bundlePromise = fetch(`${import.meta.env.BASE_URL}data.json`, { cache: 'no-store' }).then((res) => {
      if (!res.ok) throw new Error('静态数据加载失败')
      return res.json() as Promise<StaticBundle>
    })
    bundlePromise.catch(() => {
      bundlePromise = null
    })
  }
  return bundlePromise
}

async function withFallback<T>(apiCall: () => Promise<T>, staticCall: (bundle: StaticBundle) => T): Promise<T> {
  if (mode !== 'static') {
    try {
      const value = await apiCall()
      mode = 'api'
      return value
    } catch (err) {
      if (mode === 'api') throw err
      mode = 'static'
    }
  }
  return staticCall(await loadBundle())
}

export function getMeta(): Promise<SiteMeta> {
  return withFallback(
    () => callApi<SiteMeta>('/api/meta'),
    (b) => b.meta,
  )
}

export function getArtifacts(): Promise<ArtifactSummary[]> {
  return withFallback(
    () => callApi<{ items: ArtifactSummary[] }>('/api/artifacts').then((r) => r.items),
    (b) =>
      b.artifacts.map((a) => ({
        id: a.id,
        name: a.name,
        era: a.era,
        category: a.category,
        tagline: a.tagline,
        glyph: a.glyph,
        accent: a.accent,
        imagePrompt: a.imagePrompt,
        sourceCount: a.sources.length,
        pending: a.sources.filter((s) => s.status !== '已核校').length,
      })),
  )
}

export function getArtifact(id: string): Promise<Artifact> {
  return withFallback(
    () => callApi<Artifact>(`/api/artifacts/${encodeURIComponent(id)}`),
    (b) => {
      const found = b.artifacts.find((a) => a.id === id)
      if (!found) throw new Error('未找到该文物')
      return found
    },
  )
}

export function getQuiz(): Promise<QuizQuestion[]> {
  return withFallback(
    () => callApi<{ items: QuizQuestion[] }>('/api/quiz').then((r) => r.items),
    (b) => b.quiz ?? [],
  )
}

export function getTimeline(): Promise<TimelineEvent[]> {
  return withFallback(
    () => callApi<{ items: TimelineEvent[] }>('/api/timeline').then((r) => r.items),
    (b) => b.timeline,
  )
}

export function ask(question: string): Promise<AskResult> {
  return withFallback(
    () =>
      callApi<AskResult>('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      }),
    (b) => askLocal(question, b),
  )
}

/** 配图地址：本地静态图直接返回，其余按文生图接口拼装。 */
export function imageUrl(prompt: string, size = 'square_hd') {
  if (!prompt) return ''
  if (/^(https?:|data:|images\/|\/)/.test(prompt)) return prompt
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=${size}`
}
