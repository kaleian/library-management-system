import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function Navbar() {
  const { count } = useReadingList()
  const [user, setUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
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

  const isLibrarian = user?.role === 'LIBRARIAN'

  const activeLinkStyle = { color: '#2563eb' }
  const linkStyle = { textDecoration: 'none', color: '#4b5563', fontWeight: '600', fontSize: '0.94rem' }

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
          style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: '#111827', fontWeight: '700', fontSize: '1.25rem' }}
        >
          <span>📚</span>
          <span>OpenLibrary</span>
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Link
            to="/"
            style={{ ...linkStyle, ...(location.pathname === '/' ? activeLinkStyle : {}) }}
          >
            Catalog
          </Link>

          <Link
            to="/booking"
            style={{ ...linkStyle, ...(location.pathname.startsWith('/booking') || location.pathname.startsWith('/spaces') ? activeLinkStyle : {}) }}
          >
            Book a Space
          </Link>

          {/* Librarian admin dropdown */}
          {isLibrarian && (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                style={{
                  ...linkStyle,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: 0,
                  color: location.pathname.startsWith('/manage') ? '#2563eb' : '#4b5563',
                }}
              >
                🛠 Admin <span style={{ fontSize: '0.7rem' }}>{menuOpen ? '▲' : '▼'}</span>
              </button>
              {menuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                    minWidth: '180px',
                    zIndex: 100,
                    overflow: 'hidden',
                  }}
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <Link
                    to="/manage/books"
                    onClick={() => setMenuOpen(false)}
                    style={{ display: 'block', padding: '11px 16px', textDecoration: 'none', color: '#374151', fontWeight: '600', fontSize: '0.9rem', borderBottom: '1px solid #f3f4f6' }}
                    onMouseEnter={(e) => (e.target.style.background = '#f9fafb')}
                    onMouseLeave={(e) => (e.target.style.background = '')}
                  >
                    📚 Manage Books
                  </Link>
                  <Link
                    to="/manage/genres"
                    onClick={() => setMenuOpen(false)}
                    style={{ display: 'block', padding: '11px 16px', textDecoration: 'none', color: '#374151', fontWeight: '600', fontSize: '0.9rem', borderBottom: '1px solid #f3f4f6' }}
                    onMouseEnter={(e) => (e.target.style.background = '#f9fafb')}
                    onMouseLeave={(e) => (e.target.style.background = '')}
                  >
                    🗂️ Manage Genres
                  </Link>
                  <Link
                    to="/manage/borrows"
                    onClick={() => setMenuOpen(false)}
                    style={{ display: 'block', padding: '11px 16px', textDecoration: 'none', color: '#374151', fontWeight: '600', fontSize: '0.9rem', borderBottom: '1px solid #f3f4f6' }}
                    onMouseEnter={(e) => (e.target.style.background = '#f9fafb')}
                    onMouseLeave={(e) => (e.target.style.background = '')}
                  >
                    📋 Borrow Requests
                  </Link>
                  <Link
                    to="/manage/bookings"
                    onClick={() => setMenuOpen(false)}
                    style={{ display: 'block', padding: '11px 16px', textDecoration: 'none', color: '#374151', fontWeight: '600', fontSize: '0.9rem' }}
                    onMouseEnter={(e) => (e.target.style.background = '#f9fafb')}
                    onMouseLeave={(e) => (e.target.style.background = '')}
                  >
                    🗓️ Space Bookings
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Reading list */}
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
            }}
          >
            <span>📖 List</span>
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
                  background: isLibrarian ? '#eff6ff' : '#f9fafb',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: `1px solid ${isLibrarian ? '#bfdbfe' : '#e5e7eb'}`,
                  fontWeight: isLibrarian ? '700' : '500',
                }}
                title={isLibrarian ? 'Librarian account' : 'Patron account'}
              >
                {isLibrarian ? '🔑' : '👤'} {user.name || user.email || 'Member'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: '#ffffff', color: '#4b5563', fontSize: '0.88rem', fontWeight: '600', cursor: 'pointer' }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/login"
                style={{ textDecoration: 'none', color: '#374151', fontWeight: '600', fontSize: '0.92rem', padding: '6px 10px' }}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                style={{ textDecoration: 'none', background: '#2563eb', color: '#ffffff', fontWeight: '600', fontSize: '0.92rem', padding: '7px 14px', borderRadius: '6px' }}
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
