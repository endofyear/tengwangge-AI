import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ArtifactGrid from '../components/ArtifactGrid'
import { useSiteData } from '../store'

export default function ArtifactsPage() {
  const { artifacts } = useSiteData()
  const [category, setCategory] = useState('全部')

  const categories = useMemo(() => ['全部', ...Array.from(new Set(artifacts.map((a) => a.category)))], [artifacts])
  const filtered = category === '全部' ? artifacts : artifacts.filter((a) => a.category === category)

  return (
    <div className="container screen page-inner">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <span>文物</span>
      </nav>

      <header className="page-head">
        <div>
          <p className="page-kicker">叁</p>
          <h1>阁中文物</h1>
        </div>
        <p>文本、碑刻、建筑构件与图像。点开任一文物，可读故事、展开史料出处，并回到原文溯源。</p>
      </header>

      <div className="filter-row" role="tablist" aria-label="按类别筛选">
        {categories.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={category === c}
            className={`filter-chip ${category === c ? 'active' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c}
            <span>{c === '全部' ? artifacts.length : artifacts.filter((a) => a.category === c).length}</span>
          </button>
        ))}
      </div>

      <ArtifactGrid items={filtered} fill />

      <div className="screen-foot">
        <Link className="text-link" to="/ask">
          对文物有疑问？去问史 →
        </Link>
      </div>
    </div>
  )
}
