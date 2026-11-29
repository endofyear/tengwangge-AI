import { Link } from 'react-router-dom'
import ArtifactGrid from '../components/ArtifactGrid'
import Hero from '../components/Hero'
import { useSiteData } from '../store'

export default function Home() {
  const { meta, artifacts, timeline } = useSiteData()
  if (!meta) return null

  return (
    <>
      <Hero meta={meta} />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-no">壹</div>
            <div>
              <h2>阁之沿革</h2>
              <p>唐永徽四年始建，上元二年因王勃作序而名扬天下，此后屡毁屡建。点击任一时点，进入对应文物页。</p>
            </div>
          </div>
          <div className="preview-list">
            {timeline.slice(0, 4).map((e) => (
              <Link key={`${e.year}-${e.title}`} className="preview-item" to={`/artifacts/${e.artifactId}`}>
                <span className="preview-year">{e.year}</span>
                <span className="preview-body">
                  <strong>{e.title}</strong>
                  <span>{e.text}</span>
                </span>
                <span className="preview-arrow">→</span>
              </Link>
            ))}
          </div>
          <div className="section-more">
            <Link className="btn btn-line" to="/timeline">
              查看完整沿革（{timeline.length} 个时点）
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <div className="section-no">贰</div>
            <div>
              <h2>阁中文物</h2>
              <p>文本、碑刻、建筑构件与图像。每件文物都可展开史料出处，并回到原典溯源。</p>
            </div>
          </div>
          <ArtifactGrid items={artifacts.slice(0, 4)} />
          <div className="section-more">
            <Link className="btn btn-line" to="/artifacts">
              查看全部 {artifacts.length} 件文物
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="ask-cta">
            <div>
              <p className="ask-kicker">叁 · 向阁问史</p>
              <h2>不必登录，直接提问</h2>
              <p className="ask-desc">
                回答由本地史料库检索拼装，每条结论都可点开出处、回到原典核对。问问阁的来历、王勃的序、或是历代重建。
              </p>
              <Link className="btn btn-primary" to="/ask">
                进入问史
              </Link>
            </div>
            <div className="ask-cta-chips">
              {meta.suggestions.slice(0, 4).map((s) => (
                <Link key={s} className="chip chip-lg" to={`/ask?q=${encodeURIComponent(s)}`}>
                  {s}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
