import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiError } from '../api'
import { useAuth } from '../auth/AuthContext'

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register'; const { login, register } = useAuth(); const navigate = useNavigate(); const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' }); const [error, setError] = useState(''); const [loading, setLoading] = useState(false)
  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value })
  const submit = async (event) => { event.preventDefault(); setError(''); setLoading(true); try { if (isRegister) await register(form); else await login({ email: form.email, password: form.password }); navigate(location.state?.from?.pathname || '/library', { replace: true }) } catch (requestError) { setError(apiError(requestError, 'Confira seus dados e tente novamente.')) } finally { setLoading(false) } }
  return <main className="auth-page"><div className="auth-panel"><div className="auth-brand"><span className="brand-mark">S</span><span>soundbox</span></div><h1>{isRegister ? 'Crie sua conta' : 'Bem-vindo de volta'}</h1><p className="muted">{isRegister ? 'Sua música, do seu jeito.' : 'Entre para acessar sua biblioteca.'}</p><form onSubmit={submit} className="form-stack">{isRegister && <label>Nome<input required value={form.name} onChange={update('name')} /></label>}<label>E-mail<input type="email" required value={form.email} onChange={update('email')} /></label><label>Senha<input type="password" required minLength="8" value={form.password} onChange={update('password')} /></label>{isRegister && <label>Confirme a senha<input type="password" required minLength="8" value={form.password_confirmation} onChange={update('password_confirmation')} /></label>}{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button" disabled={loading}>{loading ? 'Aguarde…' : isRegister ? 'Criar conta' : 'Entrar'}</button></form><p className="auth-switch">{isRegister ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Entrar' : 'Cadastre-se'}</Link></p></div></main>
}
