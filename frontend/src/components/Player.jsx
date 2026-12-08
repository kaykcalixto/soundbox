import { usePlayer } from '../player/PlayerContext'
import CoverArt from './CoverArt'
import AudioVisualizer from './AudioVisualizer'
import Vinyl from './Vinyl'

function formatTime(value) { if (!Number.isFinite(value) || value < 0) return '0:00'; const minutes = Math.floor(value / 60); const seconds = Math.floor(value % 60).toString().padStart(2, '0'); return `${minutes}:${seconds}` }
const repeatLabels = { off: 'Repetição desativada', track: 'Repetir faixa', context: 'Repetir fila' }

export default function Player() {
  const { audioRef, currentTrack, isPlaying, progress, duration, volume, shuffle, repeat, error, togglePlay, next, previous, seek, setVolume, toggleShuffle, cycleRepeat, retry } = usePlayer()
  if (!currentTrack) return <div className="player player-empty" aria-label="Player de música"><span>Selecione uma faixa para começar a ouvir</span></div>
  return <section className="player" aria-label="Player de música">
    <div className="now-playing"><Vinyl track={currentTrack} isPlaying={isPlaying} /><CoverArt className="player-art" url={currentTrack.cover_url} generatedCover={currentTrack.generated_cover} seed={currentTrack.cover_seed || currentTrack.title} alt={`Capa de ${currentTrack.title}`} /><div className="player-track"><strong>{currentTrack.title}</strong><span>{currentTrack.artist}</span>{error && <span className="player-error" role="alert">{error} <button onClick={retry}>Tentar novamente</button></span>}</div></div>
    <div className="player-controls"><div className="control-buttons"><button className={shuffle ? 'active-control' : ''} onClick={toggleShuffle} aria-pressed={shuffle} aria-label={shuffle ? 'Desativar aleatório' : 'Ativar aleatório'}>⤨</button><button onClick={previous} aria-label="Faixa anterior">⏮</button><button className="play-button" onClick={togglePlay} aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}>{isPlaying ? 'Ⅱ' : '▶'}</button><button onClick={next} aria-label="Próxima faixa">⏭</button><button className={repeat !== 'off' ? 'active-control' : ''} onClick={cycleRepeat} aria-pressed={repeat !== 'off'} aria-label={repeatLabels[repeat]}>{repeat === 'track' ? '↻1' : '↻'}</button></div><div className="progress-row"><span>{formatTime(progress)}</span><input type="range" min="0" max={duration || 0} step="0.1" value={Math.min(progress, duration || 0)} onChange={event => seek(event.target.value)} aria-label="Progresso da faixa" /><span>{formatTime(duration)}</span></div></div>
    <div className="volume-control"><span aria-hidden="true">⌕</span><input type="range" min="0" max="1" step="0.01" value={volume} onChange={event => setVolume(event.target.value)} aria-label="Volume" /></div><AudioVisualizer audioRef={audioRef} isPlaying={isPlaying} />
  </section>
}
