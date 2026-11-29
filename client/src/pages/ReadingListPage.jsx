import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList()
  const [borrowSuccess, setBorrowSuccess] = useState(false)
  const navigate = useNavigate()

  const handleCheckout = () => {
    const token = localStorage.getItem('token') || localStorage.getItem('access_token')
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/reading-list' } } })
      return
    }

    setBorrowSuccess(true)
    clearList()
  }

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
            Your requested titles have been sent to the circulation desk. Pick them up within 48 hours.
          </p>
        </div>
      )}

      {readingList.length === 0 ? (
        <div
          style={{
            background: '#fff',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            padding: '48px 20px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📚</div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0 0 8px' }}>
            Your reading list is empty
          </h2>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', marginBottom: '20px' }}>
            Explore our catalog and click "Add to Reading List" on any book.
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
            </div>
          ))}

          <div
            style={{
              marginTop: '16px',
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <button
              type="button"
              onClick={handleCheckout}
              style={{
                padding: '12px 24px',
                borderRadius: '8px',
                border: 'none',
                background: '#2563eb',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Request to Borrow ({readingList.length})
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReadingListPage
