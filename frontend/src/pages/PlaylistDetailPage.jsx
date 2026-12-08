import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { apiError, normalizePlaylist } from '../api'
import TrackCard from '../components/TrackCard'
import { useAuth } from '../auth/AuthContext'

export default function PlaylistDetailPage() {
  const { id } = useParams(); const { user } = useAuth(); const [playlist, setPlaylist] = useState(null); const [error, setError] = useState(''); const [copyState, setCopyState] = useState(''); const [sharing, setSharing] = useState(false)
  const isOwner = Boolean(user?.id && playlist?.owner?.id === user.id)
  const publicLink = useMemo(() => playlist?.slug ? `${window.location.origin}/playlist/${playlist.slug}` : '', [playlist?.slug])
  const load = () => api.get(`/playlists/${id}`).then(response => setPlaylist(normalizePlaylist(response.data.data))).catch(exception => setError(apiError(exception)))
  useEffect(() => { load() }, [id])
  const updateSharing = async visibility => { setSharing(true); try { setPlaylist(normalizePlaylist((await api.patch(`/playlists/${id}/sharing`, { visibility })).data.data)); setError('') } catch (exception) { setError(apiError(exception)) } finally { setSharing(false) } }
  const regenerate = async () => { setSharing(true); try { setPlaylist(normalizePlaylist((await api.post(`/playlists/${id}/regenerate-link`)).data.data)); setCopyState('Novo link gerado') } catch (exception) { setError(apiError(exception)) } finally { setSharing(false) } }
  const copyLink = async () => { try { await navigator.clipboard.writeText(publicLink); setCopyState('Link copiado'); setTimeout(() => setCopyState(''), 1800) } catch { setCopyState('Não foi possível copiar') } }
  if (error && !playlist) return <section className="page"><Link className="back-link" to="/playlists">← Playlists</Link><div className="notice error">{error}</div></section>
  if (!playlist) return <section className="page"><div className="empty-state">Carregando playlist…</div></section>
  return <section className="page"><Link className="back-link" to="/playlists">← Playlists</Link><header className="playlist-hero"><div className="playlist-cover large">♫</div><div><p className="eyebrow">Playlist</p><h1>{playlist.name}</h1><p className="muted">{playlist.description || 'Uma coleção pessoal de faixas.'}</p><span className="count-label">{playlist.tracks.length} faixas</span></div></header>{isOwner && <div className="sharing-panel"><strong>Compartilhamento</strong><span className="muted">{playlist.visibility === 'public' ? 'Qualquer pessoa com o link pode ouvir.' : 'Somente você pode acessar esta playlist.'}</span><div className="sharing-actions"><button className="secondary-button" disabled={sharing} onClick={() => updateSharing(playlist.visibility === 'public' ? 'private' : 'public')}>{playlist.visibility === 'public' ? 'Tornar privada' : 'Tornar pública'}</button>{playlist.visibility === 'public' && <><button className="secondary-button" disabled={sharing} onClick={copyLink}>Copiar link</button><button className="secondary-button" disabled={sharing} onClick={regenerate}>Regenerar link</button></>}</div>{copyState && <small className="muted">{copyState}</small>}</div>}{error && <div className="notice error">{error}</div>}{playlist.tracks.length ? <div className="track-list">{playlist.tracks.map(track => <TrackCard key={track.id} track={track} queue={playlist.tracks} />)}</div> : <div className="empty-state"><span className="empty-icon">♫</span><h2>Playlist vazia</h2><p>Adicione faixas a esta playlist quando estiver pronta.</p></div>}</section>
}
