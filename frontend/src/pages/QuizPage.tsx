import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../store'

const LETTERS = ['A', 'B', 'C', 'D']

export default function QuizPage() {
  const { quiz, artifacts } = useSiteData()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [showResult, setShowResult] = useState(false)

  const total = quiz.length
  const q = quiz[index]
  const answered = answers[index] ?? null
  const doneCount = answers.filter((a) => a !== null).length

  const score = useMemo(
    () => quiz.reduce((n, item, i) => (answers[i] !== null && answers[i] === item.answer ? n + 1 : n), 0),
    [quiz, answers],
  )

  function choose(option: number) {
    if (answered !== null) return
    setAnswers((prev) => {
      const next = [...prev]
      next[index] = option
      return next
    })
  }

  function restart() {
    setAnswers([])
    setIndex(0)
    setShowResult(false)
  }

  if (total === 0 || !q) {
    return (
      <div className="container screen page-inner">
        <div className="not-found">
          <h1>题库加载中</h1>
          <p>请稍候，或刷新页面重试。</p>
        </div>
      </div>
    )
  }

  const related = artifacts.find((a) => a.id === q.artifactId)
  const ratio = score / total
  const comment = ratio === 1 ? '全对。阁中掌故，已在胸中。' : ratio >= 0.8 ? '很稳，只差一两处细节。' : ratio >= 0.5 ? '基础不错，可回看几件文物的史料。' : '不妨先去文物页读一读，再来一轮。'

  return (
    <div className="container screen page-inner">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>答题</span>
      </nav>

      <header className="page-head">
        <div>
          <p className="page-kicker">肆</p>
          <h1>文史答题</h1>
        </div>
        <p>读图、读碑、读史料，再由你来判断。每题作答后立即核对答案与文物出处。</p>
      </header>

      {showResult ? (
        <section className="quiz-result">
          <p className="quiz-label">本轮成绩</p>
          <p className="quiz-score">
            <strong>{score}</strong>
            <span>/ {total}</span>
          </p>
          <p className="quiz-comment">{comment}</p>
          <div className="quiz-result-actions">
            <button className="btn btn-primary" onClick={restart}>
              再来一轮
            </button>
            <Link className="btn btn-ghost" to="/artifacts">
              浏览文物
            </Link>
          </div>
        </section>
      ) : (
        <div className="quiz-layout">
          <aside className="quiz-side">
            <p className="quiz-label">进度</p>
            <div className="quiz-progress">
              <span style={{ width: `${(doneCount / total) * 100}%` }} />
            </div>
            <strong>
              {doneCount} / {total}
            </strong>
            <p className="quiz-hint">选一个答案，立刻核对出处；答错也能看到对应文物。</p>
            <Link className="text-link" to="/artifacts">
              不确定？先去看文物 →
            </Link>
          </aside>

          <section className="quiz-card">
            <header className="quiz-card-head">
              <span>第 {index + 1} 题</span>
              <small>共 {total} 题</small>
            </header>

            <h2>{q.question}</h2>

            <div className="quiz-options">
              {q.options.map((option, i) => {
                const state = answered === null ? '' : i === q.answer ? 'correct' : i === answered ? 'wrong' : 'dim'
                return (
                  <button key={option} className={`quiz-option ${state}`} onClick={() => choose(i)} disabled={answered !== null}>
                    <span className="opt-key">{LETTERS[i]}</span>
                    <span className="opt-text">{option}</span>
                    {state === 'correct' && <i className="opt-mark">✓</i>}
                    {state === 'wrong' && <i className="opt-mark">✕</i>}
                  </button>
                )
              })}
            </div>

            {answered !== null && (
              <div className={`quiz-feedback ${answered === q.answer ? 'ok' : 'no'}`}>
                <strong>
                  {answered === q.answer ? '答对了' : '答错了'} · 正确答案 {LETTERS[q.answer]}
                </strong>
                <p>{q.explain}</p>
                {related && (
                  <Link className="btn btn-small" to={`/artifacts/${related.id}`}>
                    查看{related.name} →
                  </Link>
                )}
              </div>
            )}

            <footer className="quiz-actions">
              <button className="btn btn-small ghost" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
                ← 上一题
              </button>
              {index < total - 1 ? (
                <button className="btn btn-small" disabled={answered === null} onClick={() => setIndex((i) => i + 1)}>
                  下一题 →
                </button>
              ) : (
                <button className="btn btn-small" disabled={answered === null} onClick={() => setShowResult(true)}>
                  查看成绩
                </button>
              )}
            </footer>
          </section>
        </div>
      )}
    </div>
  )
}
