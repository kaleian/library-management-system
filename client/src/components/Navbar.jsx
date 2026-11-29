import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function Navbar() {
  const { count } = useReadingList()
  const [user, setUser] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()

  const syncAuth = () => {
    try {
      const storedUser = localStorage.getItem('user')
      const token = localStorage.getItem('token') || localStorage.getItem('access_token')
      if (token && storedUser) {
        setUser(JSON.parse(storedUser))
      } else if (token) {
        setUser({ name: 'Member' })
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    }
  }

  useEffect(() => {
    syncAuth()
    const handleAuthChange = () => syncAuth()
    window.addEventListener('auth-change', handleAuthChange)
    window.addEventListener('storage', handleAuthChange)
    return () => {
      window.removeEventListener('auth-change', handleAuthChange)
      window.removeEventListener('storage', handleAuthChange)
    }
  }, [location])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    syncAuth()
    window.dispatchEvent(new Event('auth-change'))
    navigate('/login')
  }

  return (
    <nav
      style={{
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 16px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            color: '#111827',
            fontWeight: '700',
            fontSize: '1.25rem',
          }}
        >
          <span>📚</span>
          <span>OpenLibrary</span>
        </Link>

        {/* Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Link
            to="/"
            style={{
              textDecoration: 'none',
              color: location.pathname === '/' ? '#2563eb' : '#4b5563',
              fontWeight: '600',
              fontSize: '0.94rem',
            }}
          >
            Catalog
          </Link>

          <Link
            to="/booking"
            style={{
              textDecoration: 'none',
              color: location.pathname.startsWith('/book') ? '#2563eb' : '#4b5563',
              fontWeight: '600',
              fontSize: '0.94rem',
            }}
          >
            Book a Space
          </Link>

          {/* Reading List counter button */}
          <Link
            to="/reading-list"
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '20px',
              background: '#f3f4f6',
              color: '#1f2937',
              fontWeight: '600',
              fontSize: '0.9rem',
              transition: 'background-color 0.15s',
            }}
          >
            <span>📖 Reading List</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '20px',
                height: '20px',
                padding: '0 6px',
                borderRadius: '10px',
                background: count > 0 ? '#2563eb' : '#9ca3af',
                color: '#ffffff',
                fontSize: '0.75rem',
                fontWeight: '700',
              }}
            >
              {count}
            </span>
          </Link>

          {/* Auth section */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  fontSize: '0.88rem',
                  color: '#374151',
                  background: '#f9fafb',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid #e5e7eb',
                }}
              >
                👤 {user.name || user.email || 'Member'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#4b5563',
                  fontSize: '0.88rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/login"
                style={{
                  textDecoration: 'none',
                  color: '#374151',
                  fontWeight: '600',
                  fontSize: '0.92rem',
                  padding: '6px 10px',
                }}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                style={{
                  textDecoration: 'none',
                  background: '#2563eb',
                  color: '#ffffff',
                  fontWeight: '600',
                  fontSize: '0.92rem',
                  padding: '7px 14px',
                  borderRadius: '6px',
                }}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
