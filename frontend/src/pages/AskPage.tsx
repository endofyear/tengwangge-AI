import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AskPanel from '../components/AskPanel'
import { useSiteData } from '../store'

export default function AskPage() {
  const { meta } = useSiteData()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const question = search.get('q') ?? ''

  return (
    <div className="container screen page-inner">
      <nav className="breadcrumb">
        <span>
          <Link to="/">首页</Link>
        </span>
        <span>/</span>
        <span>问史</span>
      </nav>

      <header className="page-head">
        <p className="page-kicker">叁</p>
        <h1>向阁问史</h1>
        <p>不必登录，直接提问。回答由本地史料库检索拼装，每条结论都可点开出处，回到原典核对。</p>
      </header>

      {meta && (
        <AskPanel
          key={question}
          suggestions={meta.suggestions}
          initialQuestion={question}
          onOpenArtifact={(artifactId, sourceId) =>
            navigate(`/artifacts/${artifactId}${sourceId ? `?source=${encodeURIComponent(sourceId)}` : ''}`)
          }
        />
      )}
    </div>
  )
}
