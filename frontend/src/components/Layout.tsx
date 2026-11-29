import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useSiteData } from '../store'

const navItems = [
  { to: '/', label: '首页', num: '01' },
  { to: '/timeline', label: '沿革', num: '02' },
  { to: '/artifacts', label: '文物', num: '03' },
  { to: '/quiz', label: '答题', num: '04' },
]

export default function Layout() {
  const { meta, error, reload } = useSiteData()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const index = navItems.findIndex((p) => p.to === pathname)
  const prev = index > 0 ? navItems[index - 1] : null
  const next = index >= 0 && index < navItems.length - 1 ? navItems[index + 1] : null

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  useEffect(() => {
    if (index < 0) return
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowRight' && next) navigate(next.to)
      if (e.key === 'ArrowLeft' && prev) navigate(prev.to)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, next, prev, navigate])

  if (!meta && error) {
    return (
      <div className="boot-error">
        <h1>内容加载失败</h1>
        <p>{error}</p>
        <p className="boot-hint">请确认后端已启动：在 backend 目录运行 go run .（默认 http://localhost:8080），或确认 data.json 已生成。</p>
        <button className="btn btn-primary" onClick={reload}>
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
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/">
            <span className="brand-seal">滕</span>
            <span className="brand-text">
              <strong>{meta.title}</strong>
              <small>历史 · 文物 · 史料溯源</small>
            </span>
          </Link>
          <nav className="site-nav">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <span className="header-badge">免登录 · 开放浏览</span>
        </div>
      </header>

      <main className="page">
        <Outlet />
      </main>

      {index >= 0 && (
        <nav className="page-nav" aria-label="页面导览">
          <span className="page-nav-count">
            {navItems[index].num}
            <i>/ 04</i>
          </span>
          {prev ? (
            <Link to={prev.to}>← {prev.label}</Link>
          ) : (
            <span className="page-nav-empty">←</span>
          )}
          {next ? (
            <Link to={next.to}>{next.label} →</Link>
          ) : (
            <span className="page-nav-empty">→</span>
          )}
        </nav>
      )}
    </div>
  )
}
