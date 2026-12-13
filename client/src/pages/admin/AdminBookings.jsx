import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

function getAuthHeaders() {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [spaces, setSpaces] = useState([])
  const [filterDate, setFilterDate] = useState('')
  const [filterSpaceId, setFilterSpaceId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    axios
      .get(`${API}/spaces`)
      .then((res) => setSpaces(res.data))
      .catch(() => {})
  }, [])

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (filterDate) params.set('date', filterDate)
      if (filterSpaceId) params.set('spaceId', filterSpaceId)
      const qs = params.toString() ? `?${params.toString()}` : ''
      const res = await axios.get(`${API}/admin/bookings${qs}`, {
        headers: getAuthHeaders(),
      })
      setBookings(res.data)
    } catch (err) {
      setError('Failed to load bookings: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }, [filterDate, filterSpaceId])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const handleCancel = async (id) => {
    setError(null)
    try {
      await axios.patch(
        `${API}/admin/bookings/${id}/cancel`,
        {},
        { headers: getAuthHeaders() },
      )
      setSuccess(`Booking #${id} cancelled.`)
      setTimeout(() => setSuccess(null), 3000)
      fetchBookings()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.')
    }
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 4px' }}>
            🗓️ Manage Space Bookings
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
            Monitor room reservations across study rooms, pods, and labs.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/manage/borrows" style={navPillStyle}>
            📋 Borrow Requests
          </Link>
          <Link to="/manage/books" style={navPillStyle}>
            📚 Manage Books
          </Link>
        </div>
      </div>

      {success && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 16px', color: '#166534', marginBottom: '18px', fontWeight: '600' }}>
          ✓ {success}
        </div>
      )}
      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 16px', color: '#dc2626', marginBottom: '18px' }}>
          {error}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
        <select
          value={filterSpaceId}
          onChange={(e) => setFilterSpaceId(e.target.value)}
          style={filterInputStyle}
        >
          <option value="">All Study Spaces</option>
          {spaces.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          style={filterInputStyle}
        />

        {(filterDate || filterSpaceId) && (
          <button
            type="button"
            onClick={() => {
              setFilterDate('')
              setFilterSpaceId('')
            }}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#4b5563', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Bookings List */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <div style={{ color: '#6b7280', padding: '20px 0' }}>Loading bookings…</div>
        ) : bookings.length === 0 ? (
          <div style={{ color: '#9ca3af', textAlign: 'center', padding: '36px 0' }}>
            No space bookings match the current filters.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {bookings.map((b) => {
              const isConfirmed = b.status === 'CONFIRMED'
              return (
                <div
                  key={b.id}
                  style={{
                    border: '1px solid #f3f4f6',
                    background: '#fafafa',
                    borderRadius: '10px',
                    padding: '16px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#9ca3af' }}>#{b.id}</span>
                      <span style={{ fontWeight: '700', color: '#111827', fontSize: '1rem' }}>
                        {b.space?.name || `Space #${b.spaceId}`}
                      </span>
                      <span
                        style={{
                          padding: '2px 10px',
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          background: isConfirmed ? '#f0fdf4' : '#f3f4f6',
                          color: isConfirmed ? '#15803d' : '#6b7280',
                        }}
                      >
                        {b.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.86rem', color: '#374151', marginTop: '4px' }}>
                      <strong>{b.date}</strong> · {b.startTime} – {b.endTime}
                      {b.space?.location && ` · ${b.space.location}`}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#6b7280', marginTop: '2px' }}>
                      Patron: <strong>{b.user?.name || `User #${b.userId}`}</strong> ({b.user?.email})
                      {b.purpose && ` · Purpose: "${b.purpose}"`}
                    </div>
                  </div>

                  {isConfirmed && (
                    <button
                      type="button"
                      onClick={() => handleCancel(b.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid #fecaca',
                        background: '#fff',
                        color: '#dc2626',
                        fontSize: '0.82rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

const navPillStyle = {
  padding: '8px 14px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  background: '#fff',
  color: '#374151',
  fontWeight: '600',
  fontSize: '0.88rem',
  textDecoration: 'none',
}

const filterInputStyle = {
  padding: '8px 12px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  background: '#fff',
  fontSize: '0.9rem',
}

export default AdminBookings
