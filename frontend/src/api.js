import axios from 'axios'
export { normalizePaginated, normalizePlaylist, normalizeTrack } from './dataNormalizers'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api', headers: { Accept: 'application/json' } })
api.interceptors.request.use((config) => { const token = localStorage.getItem('soundbox_token'); if (token) config.headers.Authorization = `Bearer ${token}`; return config })
api.interceptors.response.use((response) => response, (error) => { if (error.response?.status === 401) { localStorage.removeItem('soundbox_token'); localStorage.removeItem('soundbox_user'); window.dispatchEvent(new Event('soundbox:unauthorized')) } return Promise.reject(error) })
export default api
export function apiError(error, fallback = 'Não foi possível concluir a operação.') { const errors = error.response?.data?.errors; return errors ? Object.values(errors).flat().join(' ') : error.response?.data?.message || fallback }
