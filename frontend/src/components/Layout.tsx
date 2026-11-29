import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useSiteData } from '../store'

const navItems = [
  { to: '/', label: '首页', end: true },
  { to: '/timeline', label: '沿革' },
  { to: '/artifacts', label: '文物' },
  { to: '/ask', label: '问史' },
]

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export default function Layout() {
  const { meta, error, reload } = useSiteData()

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
      <ScrollToTop />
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
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <span className="header-badge">免登录 · 开放浏览</span>
        </div>
      </header>

      {error && (
        <div className="container">
          <p className="inline-error">{error}</p>
        </div>
      )}

      <main className="page">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <span className="brand-seal small">滕</span>
            <p className="footer-title">滕王阁 · 历史与文物</p>
            <p className="footer-sub">落霞与孤鹜齐飞，秋水共长天一色</p>
          </div>
          <div className="footer-right">
            <nav className="footer-nav">
              {navItems.map((item) => (
                <Link key={item.to} to={item.to}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <p className="footer-note">{meta.disclaimer}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
