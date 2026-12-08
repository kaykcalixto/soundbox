import { useEffect, useState } from 'react'
import { generateRetroCover } from '../player/retroCover'

export default function CoverArt({ url, alt, className, generatedCover, seed }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [url])

  const fallback = generatedCover || generateRetroCover(seed || alt || 'soundbox')
  return <div className={className}>
    {url && !failed ? <img src={url} alt={alt} onError={() => setFailed(true)} /> : <img src={fallback} alt={alt} />}
  </div>
}
