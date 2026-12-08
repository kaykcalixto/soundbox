const CACHE_PREFIX = 'soundbox_retro_cover:'

function hashSeed(value) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) hash = Math.imul(hash ^ value.charCodeAt(index), 16777619)
  return hash >>> 0
}

export function generateRetroCover(seed = 'soundbox') {
  const key = `${CACHE_PREFIX}${seed}`
  try { const cached = localStorage.getItem(key); if (cached) return cached } catch { /* storage unavailable */ }
  const hash = hashSeed(seed)
  const hue = hash % 360
  const secondHue = (hue + 70 + ((hash >>> 8) % 100)) % 360
  const angle = hash % 360
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(${hue} 80% 55%)"/><stop offset="1" stop-color="hsl(${secondHue} 85% 35%)"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)"/><circle cx="256" cy="256" r="170" fill="none" stroke="white" stroke-opacity=".8" stroke-width="18"/><path d="M70 380L442 132M92 442L420 70" stroke="white" stroke-opacity=".28" stroke-width="36"/><path d="M100 256H412M256 100V412" stroke="white" stroke-opacity=".5" stroke-width="8" transform="rotate(${angle} 256 256)"/><circle cx="256" cy="256" r="34" fill="#17171a"/><circle cx="256" cy="256" r="10" fill="white"/></svg>`
  const generated = `data:image/svg+xml,${encodeURIComponent(svg)}`
  try { localStorage.setItem(key, generated) } catch { /* storage unavailable */ }
  return generated
}

export function trackCoverSeed(track) {
  return track?.cover_seed || [track?.title, track?.artist, track?.album].filter(Boolean).join('|') || 'soundbox'
}
