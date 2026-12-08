import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api, { apiError, normalizePlaylist } from '../api'
import TrackCard from '../components/TrackCard'
import { usePlayer } from '../player/PlayerContext'

export default function PublicPlaylistPage() {
  const { slug } = useParams()
  const { playTrack } = usePlayer()
  const [playlist, setPlaylist] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    api.get(`/public/playlists/${slug}`).then(response => { if (active) setPlaylist(normalizePlaylist(response.data.data)) }).catch(exception => { if (active) setError(apiError(exception, 'Playlist pública não encontrada.')) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [slug])

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { setError('Não foi possível copiar o link.') }
  }

  if (loading) return <main className="page public-page"><div className="empty-state">Carregando playlist…</div></main>
  if (error || !playlist) return <main className="page public-page"><div className="empty-state"><span className="empty-icon">♫</span><h2>Playlist indisponível</h2><p>{error || 'Esta playlist é privada ou não existe.'}</p></div></main>
  return <main className="page public-page"><header className="page-header"><div><p className="eyebrow">Playlist pública</p><h1>{playlist.name}</h1><p className="muted">{playlist.description || 'Uma seleção compartilhada no SoundBox.'}</p><span className="count-label">{playlist.tracks.length} faixas{playlist.owner?.name ? ` · por ${playlist.owner.name}` : ''}</span></div><div className="public-actions"><button className="primary-button" disabled={!playlist.tracks.length} onClick={() => playTrack(playlist.tracks[0], playlist.tracks)}>▶ Ouvir playlist</button><button className="secondary-button" onClick={copyLink}>{copied ? 'Link copiado' : 'Copiar link'}</button></div></header>{playlist.tracks.length ? <div className="track-list">{playlist.tracks.map(track => <TrackCard key={track.id} track={track} queue={playlist.tracks} />)}</div> : <div className="empty-state"><span className="empty-icon">♫</span><h2>Playlist vazia</h2><p>O proprietário ainda não adicionou faixas.</p></div>}</main>
}
