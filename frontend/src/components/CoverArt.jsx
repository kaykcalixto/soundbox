import { useEffect, useState } from 'react'

export default function CoverArt({ url, alt, className }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [url])

  return <div className={className}>
    {url && !failed ? <img src={url} alt={alt} onError={() => setFailed(true)} /> : <span aria-hidden="true">♫</span>}
  </div>
}
