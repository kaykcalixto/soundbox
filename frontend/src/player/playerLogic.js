export const REPEAT_MODES = ['off', 'track', 'context']

export function isPlayableTrack(track) {
  return Boolean(track?.id != null && typeof track.audio_url === 'string' && track.audio_url.trim())
}

export function getPlayableQueue(queue) {
  return Array.isArray(queue) ? queue.filter(isPlayableTrack) : []
}

export function clamp(value, min, max) {
  return Math.min(Math.max(Number(value) || 0, min), max)
}

export function shuffleTracks(tracks, currentTrack) {
  const rest = tracks.filter(track => track.id !== currentTrack?.id)
  for (let index = rest.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[rest[index], rest[randomIndex]] = [rest[randomIndex], rest[index]]
  }
  return currentTrack ? [currentTrack, ...rest] : rest
}

export function getNextIndex(queueLength, currentIndex, repeat) {
  if (!queueLength || currentIndex < 0 || (repeat === 'off' && currentIndex === queueLength - 1)) return -1
  return (currentIndex + 1) % queueLength
}
