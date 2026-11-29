import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import { useSiteData } from '../store'

export default function Home() {
  const { meta } = useSiteData()
  if (!meta) return null

  return (
    <div className="screen screen-home">
      <Hero meta={meta} />
      <span className="screen-arrow" aria-hidden="true">
        使用 ← → 或右下角翻页
      </span>
      <Link className="screen-next" to="/timeline">
        下一屏 · 阁之沿革
      </Link>
    </div>
  )
}
