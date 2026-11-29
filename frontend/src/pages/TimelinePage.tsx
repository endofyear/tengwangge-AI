import { Link } from 'react-router-dom'
import Timeline from '../components/Timeline'
import { useSiteData } from '../store'

export default function TimelinePage() {
  const { timeline } = useSiteData()

  return (
    <div className="container page-inner">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>沿革</span>
      </nav>

      <header className="page-head">
        <p className="page-kicker">壹</p>
        <h1>阁之沿革</h1>
        <p>
          从永徽始建到 1989 年新阁落成，一千三百余年间屡毁屡建。每个时点都能进入对应文物，查看史料出处与溯源链接。
        </p>
      </header>

      <Timeline events={timeline} />

      <div className="page-foot">
        <Link className="btn btn-line" to="/artifacts">
          接着看：阁中文物 →
        </Link>
      </div>
    </div>
  )
}
