interface Props {
  title: string
}

const navItems = [
  { href: '#timeline', label: '沿革' },
  { href: '#artifacts', label: '文物' },
  { href: '#ask', label: '问史' },
]

export default function Header({ title }: Props) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#top">
          <span className="brand-seal">滕</span>
          <span className="brand-text">
            <strong>{title}</strong>
            <small>历史 · 文物 · 史料溯源</small>
          </span>
        </a>
        <nav className="site-nav">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <span className="header-badge">免登录 · 开放浏览</span>
      </div>
    </header>
  )
}
