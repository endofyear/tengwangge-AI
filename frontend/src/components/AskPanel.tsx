import { useEffect, useRef, useState } from 'react'
import { ask } from '../api'
import type { AskResult } from '../types'

interface AskRequest {
  id: number
  text: string
}

interface Props {
  suggestions: string[]
  askRequest: AskRequest | null
  onRequestHandled: () => void
  onOpenArtifact: (artifactId: string, sourceId?: string) => void
}

type Message =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'assistant'; result?: AskResult; error?: string }

const confidenceLabel: Record<string, string> = {
  high: '命中史料 · 高置信',
  medium: '相关条目 · 中置信',
  low: '弱相关 · 参考',
}

let seq = 0
const nextId = () => ++seq

export default function AskPanel({ suggestions, askRequest, onRequestHandled, onOpenArtifact }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const handledRef = useRef<number | null>(null)

  const submit = async (raw: string) => {
    const question = raw.trim()
    if (!question || loading) return
    setInput('')
    setMessages((prev) => [...prev, { id: nextId(), role: 'user', text: question }])
    setLoading(true)
    try {
      const result = await ask(question)
      setMessages((prev) => [...prev, { id: nextId(), role: 'assistant', result }])
    } catch (err) {
      const text = err instanceof Error ? err.message : '网络异常，请稍后再试'
      setMessages((prev) => [...prev, { id: nextId(), role: 'assistant', error: text }])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!askRequest || handledRef.current === askRequest.id) return
    handledRef.current = askRequest.id
    void submit(askRequest.text)
    onRequestHandled()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askRequest])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, loading])

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void submit(input)
    }
  }

  return (
    <div className="ask-layout">
      <div className="ask-side">
        <p className="ask-kicker">问史 · 知识库检索</p>
        <h2>向阁问史，回答皆有出处</h2>
        <p className="ask-desc">
          输入关于滕王阁、文物或史料的问题。系统会在本地知识库中检索相关文物与史料原文，拼装成回答，并附上可点击的溯源出处。
        </p>
        <ol className="ask-steps">
          <li>
            <span>检索</span>在 8 件文物、13 条史料中定位相关条目
          </li>
          <li>
            <span>拼装</span>以文物档案与史料引文生成回答，不做自由发挥
          </li>
          <li>
            <span>溯源</span>每条回答附出处，可跳转原典全文
          </li>
        </ol>
        <p className="ask-note">MVP 阶段使用本地检索，未接入大模型；无需登录即可提问。</p>
      </div>

      <div className="chat">
        <div className="chat-log" ref={listRef}>
          {messages.length === 0 && (
            <div className="chat-empty">
              <p className="chat-empty-title">可以这样问：</p>
              <div className="suggestion-row">
                {suggestions.slice(0, 4).map((s) => (
                  <button key={s} className="chip chip-lg" onClick={() => void submit(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="msg user">
                <p>{m.text}</p>
              </div>
            ) : (
              <div key={m.id} className="msg assistant">
                {m.error ? (
                  <p className="msg-error">请求失败：{m.error}</p>
                ) : (
                  m.result && <AnswerBlock result={m.result} onOpenArtifact={onOpenArtifact} onFollowup={(q) => void submit(q)} />
                )}
              </div>
            ),
          )}

          {loading && (
            <div className="msg assistant">
              <div className="typing" aria-label="检索中">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
        </div>

        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault()
            void submit(input)
          }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="试试：滕王阁是谁建的？"
            rows={2}
            maxLength={300}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
            提问
          </button>
        </form>
        <p className="chat-hint">Enter 发送 · Shift + Enter 换行 · 回答来自本地史料库，仅供学习参考</p>
      </div>
    </div>
  )
}

function AnswerBlock({
  result,
  onOpenArtifact,
  onFollowup,
}: {
  result: AskResult
  onOpenArtifact: (artifactId: string, sourceId?: string) => void
  onFollowup: (q: string) => void
}) {
  return (
    <div className="answer">
      <span className={`confidence ${result.confidence}`}>{confidenceLabel[result.confidence] ?? '参考资料'}</span>
      {result.answer.map((p, i) => (
        <p key={i} className={i === 0 ? 'answer-lead' : undefined}>
          {p}
        </p>
      ))}

      {result.citations.length > 0 && (
        <div className="citation-list">
          <p className="citation-title">史料出处</p>
          {result.citations.map((c) => (
            <div key={`${c.artifactId}-${c.source.id}`} className="citation">
              <div className="citation-head">
                <strong>{c.source.title}</strong>
                <span>
                  {c.source.author} · {c.source.era}
                </span>
              </div>
              <p className={c.source.quote.startsWith('（') ? 'citation-quote muted' : 'citation-quote'}>
                {c.source.quote.startsWith('（') ? c.source.note : `「${c.source.quote}」`}
              </p>
              <p className="citation-locator">{c.source.locator}</p>
              <div className="citation-actions">
                <button className="btn btn-small ghost" onClick={() => onOpenArtifact(c.artifactId, c.source.id)}>
                  展开文物与史料
                </button>
                {c.source.url && (
                  <a className="citation-link" href={c.source.url} target="_blank" rel="noreferrer">
                    溯源原文 ↗
                  </a>
                )}
                <span className={`status ${c.source.status === '已核校' ? 'ok' : 'warn'}`}>{c.source.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {result.followups.length > 0 && (
        <div className="followups">
          {result.followups.map((f) => (
            <button key={f} className="chip" onClick={() => onFollowup(f)}>
              {f}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
