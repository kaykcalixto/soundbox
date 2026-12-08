import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { apiError, normalizePaginated, normalizePlaylist } from '../api'

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState([]); const [name, setName] = useState(''); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const load = async () => { try { setPlaylists(normalizePaginated((await api.get('/playlists')).data, normalizePlaylist).data) } catch (e) { setError(apiError(e)) } finally { setLoading(false) } }; useEffect(() => { load() }, [])
  const create = async (event) => { event.preventDefault(); if (!name.trim()) return; try { const response = await api.post('/playlists', { name }); setPlaylists(items => [normalizePlaylist(response.data.data), ...items]); setName('') } catch (e) { setError(apiError(e)) } }
  return <section className="page"><header className="page-header"><div><p className="eyebrow">Organize seus momentos</p><h1>Playlists</h1><p className="muted">Coleções para cada parte do seu dia.</p></div></header>{error && <div className="notice error">{error}</div>}<form className="create-playlist" onSubmit={create}><input placeholder="Nome da nova playlist" value={name} onChange={e => setName(e.target.value)} /><button className="primary-button">Criar playlist</button></form>{loading ? <div className="empty-state">Carregando playlists…</div> : playlists.length ? <div className="playlist-grid">{playlists.map(playlist => <Link className="playlist-card" to={`/playlists/${playlist.id}`} key={playlist.id}><div className="playlist-cover">♫</div><strong>{playlist.name}</strong><span>{playlist.tracks?.length || 0} faixas</span></Link>)}</div> : <div className="empty-state"><span className="empty-icon">▦</span><h2>Nenhuma playlist ainda</h2><p>Crie uma playlist para organizar suas faixas.</p></div>}</section>
}
