import { useEffect, useState } from 'react'
import api, { apiError, normalizePaginated, normalizeTrack } from '../api'
import TrackCard from '../components/TrackCard'
import TrackForm from './TrackForm'

const tracksFrom = response => normalizePaginated(response.data, normalizeTrack).data

export default function LibraryPage() {
  const [tracks, setTracks] = useState([])
  const [favorites, setFavorites] = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [library, liked, played] = await Promise.all([api.get('/tracks'), api.get('/favorites'), api.get('/recently-played')])
      setTracks(tracksFrom(library)); setFavorites(tracksFrom(liked)); setRecent(tracksFrom(played))
    } catch (exception) { setError(apiError(exception)) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const updateTrack = (items, track) => items.map(item => item.id === track.id ? { ...item, ...track } : item)
  const toggleFavorite = async track => {
    const next = !track.is_favorite
    const update = item => ({ ...item, is_favorite: next })
    setTracks(items => updateTrack(items, update(track)))
    setRecent(items => updateTrack(items, update(track)))
    setFavorites(items => next ? [update(track), ...items.filter(item => item.id !== track.id)] : items.filter(item => item.id !== track.id))
    try { await api[next ? 'post' : 'delete'](`/tracks/${track.id}/favorite`) } catch (exception) { setError(apiError(exception)); load() }
  }
  const remove = async track => { if (!window.confirm(`Excluir “${track.title}”?`)) return; try { await api.delete(`/tracks/${track.id}`); setTracks(items => items.filter(item => item.id !== track.id)); setFavorites(items => items.filter(item => item.id !== track.id)); setRecent(items => items.filter(item => item.id !== track.id)) } catch (exception) { setError(apiError(exception)) } }
  const card = (track, queue, options = {}) => <TrackCard key={track.id} track={track} queue={queue} onFavoriteToggle={toggleFavorite} {...options} />

  return <section className="page"><header className="page-header"><div><p className="eyebrow">Sua coleção</p><h1>Biblioteca</h1><p className="muted">{tracks.length} {tracks.length === 1 ? 'faixa' : 'faixas'} na sua biblioteca</p></div><button className="primary-button" onClick={() => { setEditing(null); setShowForm(true) }}>+ Adicionar faixa</button></header>{error && <div className="notice error">{error}</div>}{loading ? <div className="empty-state">Carregando sua música…</div> : <><LibrarySection title="Músicas Curtidas" tracks={favorites} empty="Você ainda não favoritou nenhuma faixa." render={track => card(track, favorites)} /><LibrarySection title="Tocadas recentemente" tracks={recent} empty="As faixas reproduzidas aparecerão aqui." render={track => card(track, recent)} /><LibrarySection title="Sua biblioteca" tracks={tracks} empty="Adicione sua primeira faixa para começar." render={track => card(track, tracks, { onEdit: item => { setEditing(item); setShowForm(true) }, onDelete: remove })} /></>}{showForm && <TrackForm track={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load() }} />}</section>
}

function LibrarySection({ title, tracks, empty, render }) {
  return <section className="library-section"><h2>{title}</h2>{tracks.length ? <div className="track-list">{tracks.map(render)}</div> : <div className="empty-state compact">{empty}</div>}</section>
}
