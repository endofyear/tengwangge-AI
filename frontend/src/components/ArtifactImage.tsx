import { useState } from 'react'
import { imageUrl } from '../api'

interface Props {
  prompt: string
  glyph: string
  accent?: string
  size?: string
  className?: string
  alt?: string
}

/** 文物配图：加载失败时退化为汉字纹样，避免破图。 */
export default function ArtifactImage({ prompt, glyph, accent = '#9e2b25', size = 'square_hd', className = '', alt = '' }: Props) {
  const [failed, setFailed] = useState(false)

  if (!prompt || failed) {
    return (
      <div className={`img-fallback ${className}`} style={{ background: `radial-gradient(circle at 30% 20%, ${accent}33, ${accent}14 60%, transparent 75%)` }}>
        <span style={{ color: accent }}>{glyph}</span>
      </div>
    )
  }

  return (
    <img
      className={`artifact-img ${className}`}
      src={imageUrl(prompt, size)}
      alt={alt || glyph}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
