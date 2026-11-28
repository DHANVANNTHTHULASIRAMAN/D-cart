import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Brand } from '../Components/Header'
import { api } from '../api'
import { useStore } from '../context/useStore'

// Shared by Login and Register. `mode` is "login" or "register".
export default function AuthForm({ mode }) {
  const isLogin = mode === 'login'
  const { user, login } = useStore()
  const [params] = useSearchParams()
  const redirect = params.get('redirect')
  // Only allow in-app paths to avoid open redirects.
  const target = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={target} replace />

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!isLogin) {
      if (form.password.length < 6) return setError('Password must be at least 6 characters.')
      if (form.password !== form.confirm) return setError('Passwords do not match.')
    }
    setBusy(true)
    try {
      const body = isLogin
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password }
      login(await api(isLogin ? '/login' : '/register', { method: 'POST', body }))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const other = `${isLogin ? '/register' : '/login'}${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`

  return (
    <main className="auth-page">
      <Brand />
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>{isLogin ? 'Sign in' : 'Create account'}</h1>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {!isLogin && (
          <label>Your name
            <input type="text" value={form.name} onChange={set('name')} autoComplete="name" required />
          </label>
        )}
        <label>Email
          <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
        </label>
        <label>Password
          <input type="password" value={form.password} onChange={set('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder={isLogin ? '' : 'At least 6 characters'} required />
        </label>
        {!isLogin && (
          <label>Re-enter password
            <input type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" required />
          </label>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Please wait...' : isLogin ? 'Sign in' : 'Create your account'}
        </button>
      </form>
      <div className="auth-switch">
        <span>{isLogin ? 'New to Dcart?' : 'Already have an account?'}</span>
        <Link to={other} className="btn btn-secondary btn-block">{isLogin ? 'Create your Dcart account' : 'Sign in'}</Link>
      </div>
    </main>
  )
}
