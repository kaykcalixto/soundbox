import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'

const PlayerContext = createContext(null)
const QUEUE_KEY = 'soundbox_player_queue'
const TRACK_KEY = 'soundbox_player_track'
const VOLUME_KEY = 'soundbox_player_volume'

function readJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback }
}

export function PlayerProvider({ children }) {
  const audioRef = useRef(null)
  const [queue, setQueue] = useState(() => readJson(QUEUE_KEY, []))
  const [currentTrack, setCurrentTrack] = useState(() => readJson(TRACK_KEY, null))
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(() => Number(localStorage.getItem(VOLUME_KEY) ?? 0.8))

  useEffect(() => { localStorage.setItem(QUEUE_KEY, JSON.stringify(queue)); localStorage.setItem(TRACK_KEY, JSON.stringify(currentTrack)) }, [queue, currentTrack])
  useEffect(() => { localStorage.setItem(VOLUME_KEY, String(volume)); if (audioRef.current) audioRef.current.volume = volume }, [volume])

  const playAudio = () => audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
  const playTrack = (track, nextQueue = queue) => { setQueue(nextQueue.length ? nextQueue : [track]); setCurrentTrack(track); setProgress(0); setIsPlaying(true) }
  const togglePlay = () => { if (!currentTrack) { if (queue[0]) playTrack(queue[0], queue); return } if (isPlaying) { audioRef.current?.pause(); setIsPlaying(false) } else playAudio() }
  const currentIndex = queue.findIndex(track => track.id === currentTrack?.id)
  const next = () => { if (!queue.length) return; const track = queue[(currentIndex + 1) % queue.length]; setCurrentTrack(track); setProgress(0); setIsPlaying(true) }
  const previous = () => { if (!queue.length) return; if (audioRef.current && progress > 3) { audioRef.current.currentTime = 0; setProgress(0); return } const track = queue[(currentIndex - 1 + queue.length) % queue.length]; setCurrentTrack(track); setProgress(0); setIsPlaying(true) }
  const seek = (value) => { const nextProgress = Number(value); if (audioRef.current) audioRef.current.currentTime = nextProgress; setProgress(nextProgress) }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined
    const updateProgress = () => setProgress(audio.currentTime)
    const setAudioDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const ended = () => next()
    audio.addEventListener('timeupdate', updateProgress); audio.addEventListener('loadedmetadata', setAudioDuration); audio.addEventListener('ended', ended)
    audio.volume = volume
    return () => { audio.removeEventListener('timeupdate', updateProgress); audio.removeEventListener('loadedmetadata', setAudioDuration); audio.removeEventListener('ended', ended) }
  }, [volume, currentIndex, queue.length])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return
    audio.src = currentTrack.audio_url
    audio.load()
    setDuration(0)
    if (isPlaying) playAudio()
  }, [currentTrack])

  const value = useMemo(() => ({ queue, currentTrack, isPlaying, progress, duration, volume, playTrack, togglePlay, next, previous, seek, setVolume }), [queue, currentTrack, isPlaying, progress, duration, volume])
  return <PlayerContext.Provider value={value}><audio ref={audioRef} preload="metadata" aria-hidden="true" />{children}</PlayerContext.Provider>
}

export function usePlayer() { return useContext(PlayerContext) }
