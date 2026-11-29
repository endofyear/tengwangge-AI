import Hero from '../components/Hero'
import { useSiteData } from '../store'

export default function Home() {
  const { meta } = useSiteData()
  if (!meta) return null

  return (
    <div className="screen screen-home">
      <Hero meta={meta} />
    </div>
  )
}
