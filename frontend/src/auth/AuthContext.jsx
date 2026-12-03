import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const navigate = useNavigate(); const [token, setToken] = useState(() => localStorage.getItem('soundbox_token')); const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('soundbox_user')) } catch { return null } })
  useEffect(() => { const handleUnauthorized = () => { setToken(null); setUser(null); navigate('/login', { replace: true }) }; window.addEventListener('soundbox:unauthorized', handleUnauthorized); return () => window.removeEventListener('soundbox:unauthorized', handleUnauthorized) }, [navigate])
  const saveSession = (data) => { localStorage.setItem('soundbox_token', data.token); localStorage.setItem('soundbox_user', JSON.stringify(data.user)); setToken(data.token); setUser(data.user) }
  const login = async (credentials) => saveSession((await api.post('/login', credentials)).data)
  const register = async (details) => saveSession((await api.post('/register', details)).data)
  const logout = async () => { try { if (token) await api.post('/logout') } finally { localStorage.removeItem('soundbox_token'); localStorage.removeItem('soundbox_user'); setToken(null); setUser(null); navigate('/login', { replace: true }) } }
  const value = useMemo(() => ({ token, user, login, register, logout }), [token, user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() { return useContext(AuthContext) }
