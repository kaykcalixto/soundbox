import CoverArt from './CoverArt'

export default function Vinyl({ track, isPlaying }) {
  return <div className={`vinyl${isPlaying ? ' vinyl-playing' : ''}`} aria-label={`Disco de ${track?.title || 'faixa atual'}`}>
    <div className="vinyl-record"><CoverArt className="vinyl-label" url={track?.cover_url} generatedCover={track?.generated_cover} seed={track?.cover_seed || track?.title} alt={`Capa de ${track?.title || 'faixa atual'}`} /></div>
    <span className="sr-only">{isPlaying ? 'Reproduzindo' : 'Pausado'}</span>
  </div>
}
