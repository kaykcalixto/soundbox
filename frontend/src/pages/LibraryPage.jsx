import { useEffect, useState } from 'react'
import api, { apiError } from '../api'
import TrackCard from '../components/TrackCard'
import TrackForm from './TrackForm'

export default function LibraryPage() {
  const [tracks, setTracks] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [editing, setEditing] = useState(null); const [showForm, setShowForm] = useState(false)
  const load = async () => { setLoading(true); try { setTracks((await api.get('/tracks')).data.data || []) } catch (e) { setError(apiError(e)) } finally { setLoading(false) } }; useEffect(() => { load() }, [])
  const remove = async (track) => { if (!window.confirm(`Excluir “${track.title}”?`)) return; try { await api.delete(`/tracks/${track.id}`); setTracks(current => current.filter(item => item.id !== track.id)) } catch (e) { setError(apiError(e)) } }
  return <section className="page"><header className="page-header"><div><p className="eyebrow">Sua coleção</p><h1>Biblioteca</h1><p className="muted">{tracks.length} {tracks.length === 1 ? 'faixa' : 'faixas'} na sua biblioteca</p></div><button className="primary-button" onClick={() => { setEditing(null); setShowForm(true) }}>+ Adicionar faixa</button></header>{error && <div className="notice error">{error}</div>}{loading ? <div className="empty-state">Carregando sua música…</div> : tracks.length ? <div className="track-list">{tracks.map(track => <TrackCard key={track.id} track={track} queue={tracks} onEdit={item => { setEditing(item); setShowForm(true) }} onDelete={remove} />)}</div> : <div className="empty-state"><span className="empty-icon">♫</span><h2>Sua biblioteca está vazia</h2><p>Adicione sua primeira faixa para começar.</p><button className="secondary-button" onClick={() => setShowForm(true)}>Adicionar faixa</button></div>}{showForm && <TrackForm track={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load() }} />}</section>
}
