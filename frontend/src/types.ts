export interface Source {
  id: string
  title: string
  author: string
  era: string
  locator: string
  quote: string
  note: string
  url: string
  status: string
}

export interface Highlight {
  title: string
  text: string
}

export interface Artifact {
  id: string
  name: string
  era: string
  category: string
  tagline: string
  glyph: string
  accent: string
  imagePrompt: string
  position: string
  fact: string
  intro: string[]
  highlights: Highlight[]
  sources: Source[]
  keywords: string[]
  related: string[]
}

export interface ArtifactSummary {
  id: string
  name: string
  era: string
  category: string
  tagline: string
  glyph: string
  accent: string
  imagePrompt: string
  sourceCount: number
  pending: number
}

export interface TimelineEvent {
  year: string
  title: string
  text: string
  artifactId: string
}

export interface Stat {
  label: string
  value: string
}

export interface SiteMeta {
  title: string
  subtitle: string
  intro: string
  heroPrompt: string
  stats: Stat[]
  suggestions: string[]
  disclaimer: string
}

export interface Citation {
  artifactId: string
  artifactName: string
  source: Source
}

export interface AskResult {
  question: string
  answer: string[]
  citations: Citation[]
  artifacts: ArtifactSummary[]
  confidence: string
  followups: string[]
}

export interface FAQEntry {
  id: string
  question: string
  answer: string
  keywords: string[]
  artifactIds: string[]
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  answer: number
  explain: string
  artifactId: string
}

/** 纯静态部署时使用的整包数据（由后端 -export 生成）。 */
export interface StaticBundle {
  meta: SiteMeta
  artifacts: Artifact[]
  timeline: TimelineEvent[]
  faqs: FAQEntry[]
  quiz: QuizQuestion[]
}
