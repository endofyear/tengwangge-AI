import { Link } from 'react-router-dom'
import Timeline from '../components/Timeline'
import { useSiteData } from '../store'

export default function TimelinePage() {
  const { timeline } = useSiteData()

  return (
    <div className="container screen page-inner">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>沿革</span>
      </nav>

      <header className="page-head">
        <div>
          <p className="page-kicker">贰</p>
          <h1>阁之沿革</h1>
        </div>
        <p>从永徽始建到 1989 年新阁落成，一千三百余年间屡毁屡建。点击任一时点，进入对应文物查看史料出处。</p>
      </header>

      <Timeline events={timeline} />

      <div className="screen-foot">
        <Link className="text-link" to="/artifacts">
          接着看：阁中文物 →
        </Link>
      </div>
    </div>
  )
}
