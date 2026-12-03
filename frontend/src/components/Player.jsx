import { usePlayer } from '../player/PlayerContext'
import CoverArt from './CoverArt'

function formatTime(value) { if (!Number.isFinite(value) || value < 0) return '0:00'; const minutes = Math.floor(value / 60); const seconds = Math.floor(value % 60).toString().padStart(2, '0'); return `${minutes}:${seconds}` }

export default function Player() {
  const { currentTrack, isPlaying, progress, duration, volume, togglePlay, next, previous, seek, setVolume } = usePlayer()
  if (!currentTrack) return <div className="player player-empty" aria-label="Player de música"><span>Selecione uma faixa para começar a ouvir</span></div>
  return <section className="player" aria-label="Player de música"><div className="now-playing"><CoverArt className="player-art" url={currentTrack.cover_url} alt={`Capa de ${currentTrack.title}`} /><div className="player-track"><strong>{currentTrack.title}</strong><span>{currentTrack.artist}</span></div></div><div className="player-controls"><div className="control-buttons"><button onClick={previous} aria-label="Faixa anterior">⏮</button><button className="play-button" onClick={togglePlay} aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}>{isPlaying ? 'Ⅱ' : '▶'}</button><button onClick={next} aria-label="Próxima faixa">⏭</button></div><div className="progress-row"><span>{formatTime(progress)}</span><input type="range" min="0" max={duration || 0} step="0.1" value={Math.min(progress, duration || 0)} onChange={event => seek(event.target.value)} aria-label="Progresso da faixa" /><span>{formatTime(duration)}</span></div></div><div className="volume-control"><span aria-hidden="true">⌕</span><input type="range" min="0" max="1" step="0.01" value={volume} onChange={event => setVolume(Number(event.target.value))} aria-label="Volume" /></div></section>
}
