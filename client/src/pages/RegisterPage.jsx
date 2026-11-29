import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('PATRON')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await axios.post(`${API}/auth/register`, {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      })

      const { access_token, user } = response.data

      // Store JWT in localStorage
      localStorage.setItem('token', access_token)
      localStorage.setItem('access_token', access_token)
      if (user) {
        localStorage.setItem('user', JSON.stringify(user))
      }

      window.dispatchEvent(new Event('auth-change'))
      navigate('/', { replace: true })
    } catch (err) {
      console.error('Registration error:', err)
      const message =
        err.response?.data?.message ||
        'Registration failed. Please try a different email.'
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
            Create an Account
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
            Join our library to borrow books and reserve spaces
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
              htmlFor="reg-name"
              style={{
                display: 'block',
                fontSize: '0.86rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px',
              }}
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              placeholder="Pat Patron"
              value={name}
              onChange={(e) => setName(e.target.value)}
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

          <div style={{ marginBottom: '18px' }}>
            <label
              htmlFor="reg-email"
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
              id="reg-email"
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

          <div style={{ marginBottom: '18px' }}>
            <label
              htmlFor="reg-password"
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
              id="reg-password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="At least 6 characters"
              minLength={6}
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

          <div style={{ marginBottom: '24px' }}>
            <label
              htmlFor="reg-role"
              style={{
                display: 'block',
                fontSize: '0.86rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px',
              }}
            >
              Account Type
            </label>
            <select
              id="reg-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
                outline: 'none',
                background: '#fff',
                cursor: 'pointer',
              }}
            >
              <option value="PATRON">Patron (Library Member)</option>
              <option value="LIBRARIAN">Librarian (Staff)</option>
            </select>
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
            {loading ? 'Creating account…' : 'Create Account'}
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
          Already have an account?{' '}
          <Link
            to="/login"
            style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
