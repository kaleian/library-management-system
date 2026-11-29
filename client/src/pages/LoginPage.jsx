import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await axios.post(`${API}/auth/login`, {
        email: email.trim(),
        password,
      })

      const { access_token, user } = response.data

      // Store JWT in localStorage
      localStorage.setItem('token', access_token)
      localStorage.setItem('access_token', access_token)
      if (user) {
        localStorage.setItem('user', JSON.stringify(user))

        // Stretch: Merge guest's localStorage reading list into user-keyed list
        try {
          const guestList = JSON.parse(localStorage.getItem('readingList') || '[]')
          const userKey = `readingList_${user.id}`
          const userList = JSON.parse(localStorage.getItem(userKey) || '[]')
          const mergedMap = new Map()
          guestList.forEach((b) => b?.id && mergedMap.set(b.id, b))
          userList.forEach((b) => b?.id && mergedMap.set(b.id, b))
          const merged = Array.from(mergedMap.values())
          localStorage.setItem(userKey, JSON.stringify(merged))
          localStorage.setItem('readingList', JSON.stringify(merged))
        } catch (mergeErr) {
          console.warn('Failed to merge reading lists on login', mergeErr)
        }
      }

      // Notify window of auth change for reactive components
      window.dispatchEvent(new Event('auth-change'))

      // Redirect back to protected route or home
      navigate(from, { replace: true })
    } catch (err) {
      console.error('Login error:', err)
      const message =
        err.response?.data?.message ||
        'Invalid email or password. Please try again.'
      setError(Array.isArray(message) ? message.join(', ') : message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '440px', margin: '60px auto', padding: '0 16px' }}>
      <div
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          padding: '36px 32px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 6px' }}>
            Welcome Back
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
            Sign in to borrow books and book study spaces
          </p>
        </div>

        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '12px 14px',
              color: '#dc2626',
              fontSize: '0.88rem',
              marginBottom: '20px',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '18px' }}>
            <label
              htmlFor="login-email"
              style={{
                display: 'block',
                fontSize: '0.86rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px',
              }}
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
                outline: 'none',
                background: '#fff',
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label
              htmlFor="login-password"
              style={{
                display: 'block',
                fontSize: '0.86rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px',
              }}
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
                outline: 'none',
                background: '#fff',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: loading ? '#93c5fd' : '#2563eb',
              color: '#ffffff',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s',
            }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div
          style={{
            marginTop: '24px',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: '#6b7280',
          }}
        >
          Don't have an account?{' '}
          <Link
            to="/register"
            style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}
          >
            Create one
          </Link>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
