import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useReadingList } from '../context/ReadingListContext.jsx'

const API = import.meta.env.VITE_API_URL

function getToken() {
  return localStorage.getItem('token') || localStorage.getItem('access_token')
}

const STATUS_BADGE = {
  REQUESTED: { bg: '#eff6ff', color: '#1d4ed8', label: 'Requested' },
  APPROVED: { bg: '#ecfeff', color: '#0e7490', label: 'Approved' },
  BORROWED: { bg: '#fef3c7', color: '#b45309', label: 'Borrowed' },
  OVERDUE: { bg: '#fef2f2', color: '#dc2626', label: 'Overdue' },
  RETURNED: { bg: '#f0fdf4', color: '#15803d', label: 'Returned' },
  CANCELLED: { bg: '#f3f4f6', color: '#6b7280', label: 'Cancelled' },
}

function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList()
  const [submitting, setSubmitting] = useState(false)
  const [borrowSuccess, setBorrowSuccess] = useState(false)
  const [error, setError] = useState(null)
  const [myRequests, setMyRequests] = useState([])
  const [loadingRequests, setLoadingRequests] = useState(false)
  const navigate = useNavigate()

  const fetchMyRequests = useCallback(async () => {
    const token = getToken()
    if (!token) {
      setMyRequests([])
      return
    }
    setLoadingRequests(true)
    try {
      const res = await axios.get(`${API}/borrow-requests/my`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setMyRequests(res.data)
    } catch (err) {
      console.error('Failed to load borrow history:', err)
    } finally {
      setLoadingRequests(false)
    }
  }, [])

  useEffect(() => {
    fetchMyRequests()
  }, [fetchMyRequests])

  const handleCheckout = async () => {
    const token = getToken()
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/reading-list' } } })
      return
    }

    setSubmitting(true)
    setError(null)
    setBorrowSuccess(false)

    try {
      await axios.post(
        `${API}/borrow-requests`,
        { bookIds: readingList.map((b) => b.id) },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setBorrowSuccess(true)
      clearList()
      fetchMyRequests()
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login', { state: { from: { pathname: '/reading-list' } } })
        return
      }
      const msg = err.response?.data?.message || 'Failed to submit borrow request.'
      setError(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancelRequest = async (id) => {
    const token = getToken()
    if (!token) return
    try {
      await axios.patch(
        `${API}/borrow-requests/${id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      )
      fetchMyRequests()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to cancel request.'
      setError(Array.isArray(msg) ? msg.join(', ') : msg)
    }
  }

  const isLoggedIn = Boolean(getToken())

  return (
    <div style={{ maxWidth: '880px', margin: '40px auto', padding: '0 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 4px' }}>
            📖 My Reading List
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
            {readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved for borrowing
          </p>
        </div>

        {readingList.length > 0 && (
          <button
            type="button"
            onClick={clearList}
            style={{
              padding: '8px 14px',
              borderRadius: '6px',
              border: '1px solid #e5e7eb',
              background: '#fff',
              color: '#dc2626',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Clear List
          </button>
        )}
      </div>

      {borrowSuccess && (
        <div
          style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '8px',
            padding: '16px 20px',
            color: '#166534',
            marginBottom: '24px',
          }}
        >
          <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', fontWeight: '700' }}>
            ✓ Borrow Request Submitted!
          </h3>
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            Your requested titles have been sent to the circulation desk. Track their status below.
          </p>
        </div>
      )}

      {error && (
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '14px 18px',
            color: '#dc2626',
            marginBottom: '20px',
            fontSize: '0.92rem',
          }}
        >
          {error}
        </div>
      )}

      {readingList.length === 0 ? (
        <div
          style={{
            background: '#fff',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            padding: '44px 20px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📚</div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0 0 8px' }}>
            Your reading list is empty
          </h2>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', marginBottom: '20px' }}>
            Explore our catalog and click "+ List" on any book to borrow.
          </p>
          <Link
            to="/"
            style={{
              display: 'inline-block',
              background: '#2563eb',
              color: '#fff',
              padding: '10px 20px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '0.92rem',
            }}
          >
            Browse Books
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {readingList.map((book) => (
            <div
              key={book.id}
              style={{
                background: '#fff',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                padding: '18px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}
            >
              <div>
                <Link
                  to={`/books/${book.id}`}
                  style={{
                    textDecoration: 'none',
                    color: '#111827',
                    fontWeight: '700',
                    fontSize: '1.05rem',
                  }}
                >
                  {book.title}
                </Link>
                <div style={{ color: '#6b7280', fontSize: '0.88rem', marginTop: '2px' }}>
                  by {book.author}
                </div>
                {book.genre && (
                  <span
                    style={{
                      display: 'inline-block',
                      background: '#eff6ff',
                      color: '#1d4ed8',
                      borderRadius: '12px',
                      padding: '2px 8px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      marginTop: '6px',
                    }}
                  >
                    {book.genre.name}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeBook(book.id)}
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
                Remove
              </button>
            </div>
          ))}

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              disabled={submitting}
              onClick={handleCheckout}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                background: submitting ? '#93c5fd' : '#2563eb',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting
                ? 'Submitting Request…'
                : `Request to Borrow (${readingList.length})`}
            </button>
          </div>
        </div>
      )}

      {/* Borrow Request History */}
      {isLoggedIn && (
        <div style={{ marginTop: '48px' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: '700', margin: '0 0 16px' }}>
            📋 My Borrow Requests
          </h2>
          {loadingRequests ? (
            <div style={{ color: '#6b7280' }}>Loading your requests…</div>
          ) : myRequests.length === 0 ? (
            <div
              style={{
                background: '#fff',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                padding: '24px',
                color: '#6b7280',
                fontSize: '0.92rem',
              }}
            >
              You haven't submitted any borrow requests yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {myRequests.map((req) => {
                const badge = STATUS_BADGE[req.status] || STATUS_BADGE.REQUESTED
                return (
                  <div
                    key={req.id}
                    style={{
                      background: '#fff',
                      borderRadius: '10px',
                      border: '1px solid #e5e7eb',
                      padding: '16px 20px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <Link
                          to={`/books/${req.bookId}`}
                          style={{ fontWeight: '700', color: '#111827', textDecoration: 'none' }}
                        >
                          {req.bookTitle}
                        </Link>
                        <span
                          style={{
                            background: badge.bg,
                            color: badge.color,
                            padding: '2px 10px',
                            borderRadius: '20px',
                            fontSize: '0.76rem',
                            fontWeight: '700',
                          }}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '4px' }}>
                        by {req.bookAuthor} · Requested{' '}
                        {new Date(req.requestDate).toLocaleDateString()}
                        {req.dueDate && ` · Due ${new Date(req.dueDate).toLocaleDateString()}`}
                        {req.returnDate && ` · Returned ${new Date(req.returnDate).toLocaleDateString()}`}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      {req.fineAmount > 0 && (
                        <span
                          style={{
                            background: '#fef2f2',
                            color: '#dc2626',
                            fontWeight: '700',
                            fontSize: '0.85rem',
                            padding: '4px 10px',
                            borderRadius: '6px',
                          }}
                        >
                          Fine: ${req.fineAmount.toFixed(2)}
                        </span>
                      )}
                      {req.status === 'REQUESTED' && (
                        <button
                          type="button"
                          onClick={() => handleCancelRequest(req.id)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: '1px solid #d1d5db',
                            background: '#fff',
                            color: '#374151',
                            fontSize: '0.82rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          Cancel Request
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ReadingListPage
