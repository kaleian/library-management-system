import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

function getAuthHeaders() {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const STATUS_BADGE = {
  REQUESTED: { bg: '#eff6ff', color: '#1d4ed8', label: 'Requested' },
  APPROVED: { bg: '#ecfeff', color: '#0e7490', label: 'Approved' },
  BORROWED: { bg: '#fef3c7', color: '#b45309', label: 'Borrowed' },
  OVERDUE: { bg: '#fef2f2', color: '#dc2626', label: 'Overdue' },
  RETURNED: { bg: '#f0fdf4', color: '#15803d', label: 'Returned' },
  CANCELLED: { bg: '#f3f4f6', color: '#6b7280', label: 'Cancelled' },
}

function AdminBorrowRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [customDueDates, setCustomDueDates] = useState({})
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const fetchRequests = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = statusFilter ? `?status=${statusFilter}` : ''
      const res = await axios.get(`${API}/admin/borrow-requests${params}`, {
        headers: getAuthHeaders(),
      })
      setRequests(res.data)
    } catch (err) {
      setError('Failed to load borrow requests: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  const flashSuccess = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 4000)
  }

  const handleStatusUpdate = async (id, nextStatus) => {
    setUpdatingId(id)
    setError(null)
    try {
      const payload = { status: nextStatus }
      if (customDueDates[id] && nextStatus !== 'RETURNED') {
        payload.dueDate = new Date(customDueDates[id]).toISOString()
      }
      const res = await axios.patch(`${API}/admin/borrow-requests/${id}`, payload, {
        headers: getAuthHeaders(),
      })
      const updated = res.data
      const fineNote =
        updated.status === 'RETURNED' && updated.fineAmount > 0
          ? ` (Overdue fine calculated: $${updated.fineAmount.toFixed(2)})`
          : ''
      flashSuccess(`Request #${id} updated to ${updated.status}${fineNote}.`)
      fetchRequests()
    } catch (err) {
      const msg = err.response?.data?.message || err.message
      setError(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      setUpdatingId(null)
    }
  }

  const pendingCount = requests.filter((r) => r.status === 'REQUESTED').length
  const activeCount = requests.filter((r) => r.status === 'BORROWED' || r.status === 'OVERDUE').length
  const totalFines = requests.reduce((sum, r) => sum + (r.fineAmount || 0), 0)

  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 4px' }}>
            📋 Manage Borrow Requests
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
            Approve requests, issue copies, mark returns, and track overdue fines.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/manage/bookings" style={navPillStyle}>
            🗓️ View Bookings
          </Link>
          <Link to="/manage/books" style={navPillStyle}>
            📚 Manage Books
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <div style={statCardStyle}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: '600', textTransform: 'uppercase' }}>Total Requests</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginTop: '4px' }}>{requests.length}</div>
        </div>
        <div style={statCardStyle}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: '600', textTransform: 'uppercase' }}>Pending Approval</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1d4ed8', marginTop: '4px' }}>{pendingCount}</div>
        </div>
        <div style={statCardStyle}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: '600', textTransform: 'uppercase' }}>Active Loans</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#b45309', marginTop: '4px' }}>{activeCount}</div>
        </div>
        <div style={statCardStyle}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: '600', textTransform: 'uppercase' }}>Total Fines</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#dc2626', marginTop: '4px' }}>${totalFines.toFixed(2)}</div>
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

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
        <label htmlFor="borrow-status-filter" style={{ fontSize: '0.88rem', fontWeight: '600', color: '#374151' }}>
          Filter by Status:
        </label>
        <select
          id="borrow-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            background: '#fff',
            fontSize: '0.9rem',
          }}
        >
          <option value="">All Statuses</option>
          <option value="REQUESTED">Requested</option>
          <option value="APPROVED">Approved</option>
          <option value="BORROWED">Borrowed</option>
          <option value="OVERDUE">Overdue</option>
          <option value="RETURNED">Returned</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Table / List */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <div style={{ color: '#6b7280', padding: '20px 0' }}>Loading borrow requests…</div>
        ) : requests.length === 0 ? (
          <div style={{ color: '#9ca3af', textAlign: 'center', padding: '36px 0' }}>
            No borrow requests found.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {requests.map((req) => {
              const badge = STATUS_BADGE[req.status] || STATUS_BADGE.REQUESTED
              const isTerminal = req.status === 'RETURNED' || req.status === 'CANCELLED'
              const busy = updatingId === req.id

              return (
                <div
                  key={req.id}
                  style={{
                    border: '1px solid #f3f4f6',
                    background: '#fafafa',
                    borderRadius: '10px',
                    padding: '16px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '14px',
                  }}
                >
                  <div style={{ flex: '1 1 300px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#9ca3af' }}>#{req.id}</span>
                      <span style={{ fontWeight: '700', color: '#111827', fontSize: '1rem' }}>
                        {req.bookTitle}
                      </span>
                      <span
                        style={{
                          background: badge.bg,
                          color: badge.color,
                          padding: '2px 10px',
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                        }}
                      >
                        {badge.label}
                      </span>
                      {req.fineAmount > 0 && (
                        <span style={{ background: '#fef2f2', color: '#dc2626', fontWeight: '700', fontSize: '0.8rem', padding: '2px 8px', borderRadius: '6px' }}>
                          Fine: ${req.fineAmount.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: '0.85rem', color: '#4b5563', marginTop: '4px' }}>
                      Patron: <strong>{req.user?.name || `User #${req.userId}`}</strong> ({req.user?.email}) · Book by {req.bookAuthor}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '2px' }}>
                      Requested: {new Date(req.requestDate).toLocaleDateString()}
                      {req.dueDate && ` · Due: ${new Date(req.dueDate).toLocaleDateString()}`}
                      {req.returnDate && ` · Returned: ${new Date(req.returnDate).toLocaleDateString()}`}
                      {req.book && ` · Copies free: ${req.book.availableCopies}/${req.book.totalCopies}`}
                    </div>
                  </div>

                  {!isTerminal && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {(req.status === 'REQUESTED' || req.status === 'APPROVED') && (
                        <input
                          type="date"
                          title="Optional custom due date"
                          value={customDueDates[req.id] || ''}
                          onChange={(e) =>
                            setCustomDueDates((prev) => ({ ...prev, [req.id]: e.target.value }))
                          }
                          style={{
                            padding: '5px 8px',
                            borderRadius: '6px',
                            border: '1px solid #d1d5db',
                            fontSize: '0.8rem',
                          }}
                        />
                      )}

                      {req.status === 'REQUESTED' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(req.id, 'APPROVED')}
                          style={actionBtn('#0891b2')}
                        >
                          Approve
                        </button>
                      )}

                      {(req.status === 'REQUESTED' || req.status === 'APPROVED') && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(req.id, 'BORROWED')}
                          style={actionBtn('#d97706')}
                        >
                          Issue Book
                        </button>
                      )}

                      {req.status === 'BORROWED' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(req.id, 'OVERDUE')}
                          style={actionBtn('#dc2626')}
                        >
                          Mark Overdue
                        </button>
                      )}

                      {(req.status === 'BORROWED' || req.status === 'OVERDUE' || req.status === 'APPROVED') && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(req.id, 'RETURNED')}
                          style={actionBtn('#16a34a')}
                        >
                          Mark Returned
                        </button>
                      )}

                      {(req.status === 'REQUESTED' || req.status === 'APPROVED') && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusUpdate(req.id, 'CANCELLED')}
                          style={actionBtnOutline}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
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

const statCardStyle = {
  background: '#fff',
  border: '1px solid #e5e7eb',
  borderRadius: '10px',
  padding: '16px 18px',
}

const actionBtn = (bg) => ({
  padding: '6px 12px',
  borderRadius: '6px',
  border: 'none',
  background: bg,
  color: '#fff',
  fontSize: '0.8rem',
  fontWeight: '600',
  cursor: 'pointer',
})

const actionBtnOutline = {
  padding: '6px 12px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  background: '#fff',
  color: '#4b5563',
  fontSize: '0.8rem',
  fontWeight: '600',
  cursor: 'pointer',
}

export default AdminBorrowRequests
