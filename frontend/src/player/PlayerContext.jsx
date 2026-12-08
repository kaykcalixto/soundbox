import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { clamp, getNextIndex, getPlayableQueue, isPlayableTrack, REPEAT_MODES, shuffleTracks } from './playerLogic'
import { getPlayerShortcut } from './playerAccessibility'
import api from '../api'

const PlayerContext = createContext(null)
const QUEUE_KEY = 'soundbox_player_queue'
const TRACK_KEY = 'soundbox_player_track'
const VOLUME_KEY = 'soundbox_player_volume'
const SHUFFLE_KEY = 'soundbox_player_shuffle'
const REPEAT_KEY = 'soundbox_player_repeat'

function readJson(key, fallback) {
  try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback } catch { return fallback }
}

export function PlayerProvider({ children }) {
  const audioRef = useRef(null)
  const isPlayingRef = useRef(false)
  const [queue, setQueue] = useState(() => getPlayableQueue(readJson(QUEUE_KEY, [])))
  const [currentTrack, setCurrentTrack] = useState(() => {
    const track = readJson(TRACK_KEY, null)
    return isPlayableTrack(track) && queue.some(queueTrack => queueTrack.id === track.id) ? track : null
  })
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(() => clamp(localStorage.getItem(VOLUME_KEY) ?? 0.8, 0, 1))
  const [shuffle, setShuffle] = useState(() => readJson(SHUFFLE_KEY, false))
  const [repeat, setRepeat] = useState(() => { const saved = readJson(REPEAT_KEY, 'off'); return REPEAT_MODES.includes(saved) ? saved : 'off' })
  const [error, setError] = useState('')
  const currentIndex = queue.findIndex(track => track.id === currentTrack?.id)

  useEffect(() => {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue)); localStorage.setItem(TRACK_KEY, JSON.stringify(currentTrack)); localStorage.setItem(SHUFFLE_KEY, JSON.stringify(shuffle)); localStorage.setItem(REPEAT_KEY, JSON.stringify(repeat))
  }, [queue, currentTrack, shuffle, repeat])
  useEffect(() => { localStorage.setItem(VOLUME_KEY, String(volume)); if (audioRef.current) audioRef.current.volume = volume }, [volume])
  useEffect(() => { isPlayingRef.current = isPlaying }, [isPlaying])

  const playAudio = useCallback(() => {
    const promise = audioRef.current?.play()
    if (promise?.then) promise.then(() => { setIsPlaying(true); setError('') }).catch(() => setIsPlaying(false))
    return promise
  }, [])
  const playTrack = useCallback((track, nextQueue = queue) => {
    if (!isPlayableTrack(track)) { setError('Esta faixa não está disponível para reprodução.'); setIsPlaying(false); return }
    const tracks = nextQueue.length ? nextQueue : [track]
    setQueue(shuffle ? shuffleTracks(tracks, track) : tracks); setCurrentTrack(track); setProgress(0); setError(''); setIsPlaying(true)
  }, [queue, shuffle])
  const play = useCallback(() => {
    if (!currentTrack && queue[0]) { playTrack(queue[0], queue); return }
    playAudio()
  }, [currentTrack, queue, playTrack, playAudio])
  const pause = useCallback(() => { audioRef.current?.pause(); setIsPlaying(false) }, [])
  const togglePlay = useCallback(() => { if (isPlaying) pause(); else play() }, [isPlaying, pause, play])
  const selectTrack = useCallback(track => { setCurrentTrack(track); setProgress(0); setError(''); setIsPlaying(true) }, [])
  const next = useCallback(() => {
    const nextIndex = getNextIndex(queue.length, currentIndex, repeat)
    if (nextIndex < 0) { pause(); return }
    selectTrack(queue[nextIndex])
  }, [queue, currentIndex, repeat, pause, selectTrack])
  const previous = useCallback(() => {
    if (!queue.length || currentIndex < 0) return
    if (audioRef.current && progress > 3) { audioRef.current.currentTime = 0; setProgress(0); return }
    selectTrack(queue[(currentIndex - 1 + queue.length) % queue.length])
  }, [queue, currentIndex, progress, selectTrack])
  const seek = useCallback(value => {
    const nextProgress = clamp(value, 0, duration || 0)
    if (audioRef.current) audioRef.current.currentTime = nextProgress
    setProgress(nextProgress)
  }, [duration])
  const setVolume = useCallback(value => setVolumeState(clamp(value, 0, 1)), [])
  const toggleShuffle = useCallback(() => setShuffle(enabled => {
    const nextValue = !enabled
    if (nextValue && queue.length > 1) setQueue(shuffleTracks(queue, currentTrack))
    return nextValue
  }), [queue, currentTrack])
  const cycleRepeat = useCallback(() => setRepeat(mode => REPEAT_MODES[(REPEAT_MODES.indexOf(mode) + 1) % REPEAT_MODES.length]), [])
  const retry = useCallback(() => { setError(''); setIsPlaying(true); audioRef.current?.load(); playAudio() }, [playAudio])

  useEffect(() => {
    const mediaSession = typeof navigator !== 'undefined' ? navigator.mediaSession : null
    if (!mediaSession) return undefined
    if (currentTrack && typeof MediaMetadata !== 'undefined') {
      mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title || 'SoundBox', artist: currentTrack.artist || '', album: currentTrack.album || 'SoundBox',
        artwork: currentTrack.cover_url ? [{ src: currentTrack.cover_url, sizes: '512x512', type: 'image/jpeg' }] : [],
      })
    }
    const actions = { play, pause, previoustrack: previous, nexttrack: next, seekto: event => { if (event.seekTime != null) seek(event.seekTime) } }
    Object.entries(actions).forEach(([action, handler]) => { try { mediaSession.setActionHandler(action, handler) } catch { /* unsupported action */ } })
    return () => Object.keys(actions).forEach(action => { try { mediaSession.setActionHandler(action, null) } catch { /* unsupported action */ } })
  }, [currentTrack, play, pause, previous, next, seek])

  useEffect(() => {
    const mediaSession = typeof navigator !== 'undefined' ? navigator.mediaSession : null
    if (!mediaSession) return
    mediaSession.playbackState = isPlaying ? 'playing' : 'paused'
    if (typeof mediaSession.setPositionState === 'function' && duration > 0 && Number.isFinite(duration)) {
      try { mediaSession.setPositionState({ duration, playbackRate: 1, position: clamp(progress, 0, duration) }) } catch { /* invalid media state */ }
    }
  }, [isPlaying, progress, duration])

  useEffect(() => {
    const audio = audioRef.current; if (!audio) return undefined
    const updateProgress = () => setProgress(audio.currentTime)
    const setAudioDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const ended = () => { if (repeat === 'track') { audio.currentTime = 0; playAudio() } else next() }
    const failed = () => {
      const nextIndex = repeat === 'track' ? -1 : getNextIndex(queue.length, currentIndex, repeat)
      if (nextIndex >= 0) {
        next()
        setError('Faixa indisponível. Avançando para a próxima.')
        return
      }
      setIsPlaying(false)
      setError('Não foi possível carregar esta faixa.')
    }
    audio.addEventListener('timeupdate', updateProgress); audio.addEventListener('loadedmetadata', setAudioDuration); audio.addEventListener('ended', ended); audio.addEventListener('error', failed); audio.volume = volume
    return () => { audio.removeEventListener('timeupdate', updateProgress); audio.removeEventListener('loadedmetadata', setAudioDuration); audio.removeEventListener('ended', ended); audio.removeEventListener('error', failed) }
  }, [volume, repeat, next, playAudio, queue.length, currentIndex])

  useEffect(() => { const audio = audioRef.current; if (!audio || !currentTrack?.audio_url) return; audio.src = currentTrack.audio_url; audio.load(); setDuration(0); if (isPlayingRef.current) playAudio() }, [currentTrack, playAudio])

  useEffect(() => {
    if (!currentTrack?.id || !localStorage.getItem('soundbox_token')) return
    api.post(`/tracks/${currentTrack.id}/played`).catch(() => {})
  }, [currentTrack?.id])

  useEffect(() => {
    const handleKeyDown = event => {
      const shortcut = getPlayerShortcut(event)
      if (!shortcut) return
      event.preventDefault()
      if (shortcut === 'toggle') togglePlay()
      if (shortcut === 'seek-backward') seek(progress - 5)
      if (shortcut === 'seek-forward') seek(progress + 5)
      if (shortcut === 'volume-up') setVolume(volume + 0.05)
      if (shortcut === 'volume-down') setVolume(volume - 0.05)
    }
    window.addEventListener('keydown', handleKeyDown); return () => window.removeEventListener('keydown', handleKeyDown)
  }, [togglePlay, seek, progress, setVolume, volume])

  const value = useMemo(() => ({ audioRef, queue, currentTrack, currentIndex, isPlaying, progress, duration, volume, shuffle, repeat, error, play, pause, playTrack, togglePlay, next, previous, seek, setVolume, toggleShuffle, cycleRepeat, retry }), [queue, currentTrack, currentIndex, isPlaying, progress, duration, volume, shuffle, repeat, error, play, pause, playTrack, togglePlay, next, previous, seek, setVolume, toggleShuffle, cycleRepeat, retry])
  return <PlayerContext.Provider value={value}><audio ref={audioRef} preload="metadata" aria-hidden="true" />{children}</PlayerContext.Provider>
}

export function usePlayer() { return useContext(PlayerContext) }
