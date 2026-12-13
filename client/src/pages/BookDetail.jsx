import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { useReadingList } from '../context/ReadingListContext.jsx'

const API = import.meta.env.VITE_API_URL

function getAuth() {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token')
  let user = null
  try {
    user = JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    user = null
  }
  return { token, user }
}

function BookDetail() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Review form state
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewError, setReviewError] = useState(null)
  const [reviewSuccess, setReviewSuccess] = useState(false)

  const { isInList, addBook, removeBook } = useReadingList()
  const inList = book ? isInList(book.id) : false
  const { token, user } = getAuth()

  const fetchBook = useCallback(() => {
    setLoading(true)
    setError(null)
    axios
      .get(`${API}/books/${id}`)
      .then((res) => setBook(res.data))
      .catch((err) => {
        console.error(err)
        setError('Book not found or failed to load.')
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    fetchBook()
  }, [fetchBook])

  if (loading) {
    return (
      <div style={{ maxWidth: '800px', margin: '48px auto', padding: '0 16px' }}>
        <div style={{ color: '#6b7280', fontSize: '1.1rem' }}>Loading book details…</div>
      </div>
    )
  }

  if (error || !book) {
    return (
      <div style={{ maxWidth: '800px', margin: '48px auto', padding: '0 16px' }}>
        <div style={{ color: '#dc2626', marginBottom: '16px' }}>{error || 'Book not found.'}</div>
        <Link to="/" style={{ color: '#2563eb', textDecoration: 'underline' }}>
          ← Back to Catalog
        </Link>
      </div>
    )
  }

  const availabilityColor = book.availableCopies > 0 ? '#16a34a' : '#dc2626'
  const availabilityText =
    book.availableCopies > 0
      ? `${book.availableCopies} of ${book.totalCopies} available`
      : 'All copies checked out'

  const reviews = book.reviews || []
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null

  const handleToggleReadingList = () => {
    if (inList) {
      removeBook(book.id)
    } else {
      addBook(book)
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!token) return
    setSubmittingReview(true)
    setReviewError(null)
    setReviewSuccess(false)

    try {
      await axios.post(
        `${API}/books/${id}/reviews`,
        { rating, comment: comment.trim() || undefined },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setComment('')
      setReviewSuccess(true)
      fetchBook()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save review.'
      setReviewError(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      setSubmittingReview(false)
    }
  }

  const handleDeleteReview = async (reviewId) => {
    if (!token) return
    try {
      await axios.delete(`${API}/books/${id}/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      fetchBook()
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to delete review.')
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '48px auto', padding: '0 16px' }}>
      <Link
        to="/"
        style={{ color: '#2563eb', textDecoration: 'underline', fontSize: '0.9rem' }}
      >
        ← Back to Catalog
      </Link>

      <div
        style={{
          marginTop: '24px',
          background: '#fff',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          padding: '32px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {book.genre && (
              <span
                style={{
                  display: 'inline-block',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  borderRadius: '20px',
                  padding: '3px 12px',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {book.genre.name}
              </span>
            )}
            {avgRating && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: '#fefce8',
                  color: '#a16207',
                  border: '1px solid #fef08a',
                  borderRadius: '20px',
                  padding: '3px 10px',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                }}
              >
                ★ {avgRating} ({reviews.length})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleReadingList}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: inList ? '1px solid #f59e0b' : '1px solid #2563eb',
              background: inList ? '#fef3c7' : '#2563eb',
              color: inList ? '#92400e' : '#ffffff',
              fontSize: '0.9rem',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            {inList ? '✓ In Reading List (Remove)' : '+ Add to Reading List'}
          </button>
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '8px' }}>
          {book.title}
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#374151', marginBottom: '20px' }}>
          by {book.author}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginBottom: '28px' }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              ISBN
            </div>
            <div style={{ fontFamily: 'monospace', marginTop: '2px' }}>{book.isbn}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Availability
            </div>
            <div style={{ color: availabilityColor, fontWeight: '600', marginTop: '2px' }}>
              {availabilityText}
            </div>
          </div>
        </div>

        {/* Reviews & Star Rating Section */}
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '16px' }}>
            Reader Reviews ({reviews.length})
          </h2>

          {/* Write a Review Form */}
          {token ? (
            <form
              onSubmit={handleReviewSubmit}
              style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                padding: '18px',
                marginBottom: '22px',
              }}
            >
              <div style={{ fontWeight: '600', fontSize: '0.92rem', marginBottom: '10px', color: '#111827' }}>
                Rate & Review this Book
              </div>

              {reviewError && (
                <div style={{ color: '#dc2626', fontSize: '0.85rem', marginBottom: '10px' }}>
                  {reviewError}
                </div>
              )}
              {reviewSuccess && (
                <div style={{ color: '#16a34a', fontSize: '0.85rem', marginBottom: '10px', fontWeight: '600' }}>
                  ✓ Your review has been published!
                </div>
              )}

              <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', alignItems: 'center' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '1.5rem',
                      cursor: 'pointer',
                      padding: '0 2px',
                      color: star <= rating ? '#f59e0b' : '#d1d5db',
                    }}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    ★
                  </button>
                ))}
                <span style={{ fontSize: '0.85rem', color: '#6b7280', marginLeft: '8px' }}>
                  {rating} / 5
                </span>
              </div>

              <textarea
                rows={3}
                placeholder="Share what you thought of this book (optional)…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.92rem',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                  marginBottom: '10px',
                  background: '#fff',
                }}
              />

              <button
                type="submit"
                disabled={submittingReview}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: submittingReview ? '#93c5fd' : '#2563eb',
                  color: '#fff',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  cursor: submittingReview ? 'not-allowed' : 'pointer',
                }}
              >
                {submittingReview ? 'Saving…' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div
              style={{
                background: '#f9fafb',
                border: '1px dashed #d1d5db',
                borderRadius: '8px',
                padding: '14px 18px',
                marginBottom: '20px',
                fontSize: '0.9rem',
                color: '#4b5563',
              }}
            >
              <Link to="/login" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>
                Sign in
              </Link>{' '}
              to leave a star rating and review.
            </div>
          )}

          {reviews.length === 0 ? (
            <p style={{ color: '#9ca3af', fontSize: '0.92rem' }}>
              No reviews yet — be the first to review!
            </p>
          ) : (
            reviews.map((r) => {
              const canDelete = user && (user.id === r.userId || user.role === 'LIBRARIAN')
              return (
                <div
                  key={r.id}
                  style={{
                    background: '#f9fafb',
                    borderRadius: '8px',
                    padding: '14px 16px',
                    marginBottom: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ color: '#f59e0b', fontSize: '1rem' }}>
                        {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                      </span>
                      <span style={{ color: '#374151', fontWeight: '600', fontSize: '0.85rem' }}>
                        {r.user?.name ?? 'Anonymous'}
                      </span>
                      <span style={{ color: '#9ca3af', fontSize: '0.78rem' }}>
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {r.comment && <p style={{ margin: 0, color: '#374151' }}>{r.comment}</p>}
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r.id)}
                      style={{
                        border: 'none',
                        background: 'none',
                        color: '#dc2626',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

export default BookDetail
