import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { useReadingList } from '../context/ReadingListContext.jsx'

const API = import.meta.env.VITE_API_URL

function BookDetail() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const { isInList, addBook, removeBook } = useReadingList()
  const inList = book ? isInList(book.id) : false

  useEffect(() => {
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

  const handleToggleReadingList = () => {
    if (inList) {
      removeBook(book.id)
    } else {
      addBook(book)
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
          {book.genre ? (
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
          ) : <span />}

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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginBottom: '24px' }}>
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

        {/* Reviews */}
        {book.reviews && book.reviews.length > 0 && (
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '16px' }}>
              Reviews ({book.reviews.length})
            </h2>
            {book.reviews.map((r) => (
              <div
                key={r.id}
                style={{
                  background: '#f9fafb',
                  borderRadius: '8px',
                  padding: '14px 16px',
                  marginBottom: '10px',
                }}
              >
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ color: '#f59e0b', fontSize: '1rem' }}>
                    {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                  </span>
                  <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                    {r.user?.name ?? 'Anonymous'}
                  </span>
                </div>
                {r.comment && <p style={{ margin: 0, color: '#374151' }}>{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default BookDetail
