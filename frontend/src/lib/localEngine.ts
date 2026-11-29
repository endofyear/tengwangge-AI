import type { Artifact, ArtifactSummary, AskResult, Citation, FAQEntry, Source, StaticBundle } from '../types'

/** 与 backend/search.go 保持同一套检索逻辑，供纯静态部署使用。 */

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}

function bigramSet(s: string): Set<string> {
  const rs = Array.from(normalize(s))
  const set = new Set<string>()
  for (let i = 0; i + 1 < rs.length; i++) set.add(rs[i] + rs[i + 1])
  if (rs.length === 1) set.add(rs[0])
  return set
}

function overlap(q: Set<string>, text: Set<string>): number {
  let n = 0
  q.forEach((g) => {
    if (text.has(g)) n++
  })
  return n
}

const bareName = (s: string) => s.replace(/[《》]/g, '')

function scoreArtifact(a: Artifact, q: string, qGrams: Set<string>): number {
  let score = 0
  const name = bareName(a.name)
  if (name && q.includes(name)) score += 10 + Array.from(name).length
  a.keywords.forEach((kw) => {
    if (q.includes(kw)) score += 6 + Array.from(kw).length
  })
  const text = [
    a.name,
    a.tagline,
    a.category,
    ...a.intro,
    ...a.highlights.map((h) => h.title + h.text),
    ...a.sources.map((s) => s.title + s.quote + s.author),
  ].join('')
  return score + overlap(qGrams, bigramSet(text))
}

function scoreFAQ(f: FAQEntry, q: string, qGrams: Set<string>): number {
  let score = 0
  f.keywords.forEach((kw) => {
    if (q.includes(kw)) score += 8 + Array.from(kw).length
  })
  return score + overlap(qGrams, bigramSet(f.question + f.answer))
}

function bestSource(a: Artifact, qGrams: Set<string>): Source {
  let best = a.sources[0]
  let bestScore = -1
  a.sources.forEach((s) => {
    const sc = overlap(qGrams, bigramSet(s.title + s.quote + s.note + s.author))
    if (sc > bestScore) {
      bestScore = sc
      best = s
    }
  })
  return best
}

function summaryOf(a: Artifact): ArtifactSummary {
  return {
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
  }
}

const citationFor = (a: Artifact, s: Source): Citation => ({ artifactId: a.id, artifactName: a.name, source: s })

function buildAnswer(a: Artifact, qGrams: Set<string>): string[] {
  const paras = [`关于「${bareName(a.name)}」：${a.tagline}。`]
  if (a.intro.length > 0) paras.push(a.intro[0])

  let bestIdx = -1
  let bestScore = 0
  a.highlights.forEach((h, i) => {
    const sc = overlap(qGrams, bigramSet(h.title + h.text))
    if (sc > bestScore) {
      bestScore = sc
      bestIdx = i
    }
  })
  if (bestIdx >= 0) paras.push(`${a.highlights[bestIdx].title}：${a.highlights[bestIdx].text}`)

  const s = bestSource(a, qGrams)
  if (s.quote.startsWith('（')) {
    paras.push(`可溯源到《${s.title}》（${s.era}）：${s.note}`)
  } else {
    paras.push(`史料依据：据《${s.title}》（${s.era}·${s.author}）载，「${s.quote}」。`)
  }
  if (s.status !== '已核校') {
    paras.push('提示：这条史料的引文标注为「待核校」，回答依据的是常见通行说法，请点击下方出处回到原文核对。')
  }
  return paras
}

export function askLocal(question: string, bundle: StaticBundle): AskResult {
  const q = normalize(question)
  const qGrams = bigramSet(question)
  const res: AskResult = {
    question,
    answer: [],
    citations: [],
    artifacts: [],
    confidence: 'low',
    followups: [],
  }
  const { artifacts, faqs, meta } = bundle

  if (!q) {
    res.answer = ['请先输入一个关于滕王阁、文物或史料的问题。']
    res.followups = meta.suggestions.slice(0, 3)
    return res
  }

  const ranked = artifacts.map((a) => ({ a, score: scoreArtifact(a, q, qGrams) })).sort((x, y) => y.score - x.score)

  let faqBest: FAQEntry | null = null
  let faqScore = 0
  for (const f of faqs) {
    const sc = scoreFAQ(f, q, qGrams)
    if (sc > faqScore) {
      faqScore = sc
      faqBest = f
    }
  }

  const topScore = ranked.length > 0 ? ranked[0].score : 0

  if (faqBest && faqScore >= 10 && faqScore >= topScore) {
    res.answer = [faqBest.answer]
    faqBest.artifactIds.forEach((id) => {
      const a = artifacts.find((x) => x.id === id)
      if (a) {
        res.citations.push(citationFor(a, bestSource(a, qGrams)))
        res.artifacts.push(summaryOf(a))
      }
    })
    res.confidence = 'high'
    artifacts.forEach((a) => {
      if (res.followups.length < 3 && !faqBest!.artifactIds.includes(a.id)) {
        res.followups.push(`「${bareName(a.name)}」是什么？`)
      }
    })
    return res
  }

  if (topScore < 5) {
    res.answer = [
      '这个问题暂时超出我的知识库范围。当前 MVP 聚焦于滕王阁的建阁人物、核心文本（王勃序、韩愈记）、建筑构件与历代重建。',
      '可以换个问法，或从下面的问题开始。',
    ]
    res.followups = meta.suggestions.slice(0, 4)
    res.artifacts = artifacts.slice(0, 3).map(summaryOf)
    return res
  }

  const top = ranked[0].a
  res.answer = buildAnswer(top, qGrams)
  res.citations.push(citationFor(top, bestSource(top, qGrams)))
  res.artifacts.push(summaryOf(top))

  if (ranked.length > 1 && ranked[1].score >= 6 && ranked[1].score * 2 >= topScore) {
    const second = ranked[1].a
    res.citations.push(citationFor(second, bestSource(second, qGrams)))
    res.artifacts.push(summaryOf(second))
  }

  res.confidence = topScore >= 18 ? 'high' : topScore >= 9 ? 'medium' : 'low'

  const seen = new Set([top.id])
  top.related.forEach((id) => {
    const a = artifacts.find((x) => x.id === id)
    if (a && !seen.has(a.id) && res.followups.length < 3) {
      seen.add(a.id)
      res.followups.push(`「${bareName(a.name)}」是什么？`)
    }
  })
  if (res.followups.length === 0) res.followups = meta.suggestions.slice(0, 2)
  return res
}
