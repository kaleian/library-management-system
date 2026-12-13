import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext.jsx'

function BookCard({ book }) {
  const isAvailable = book.availableCopies > 0
  const { isInList, addBook, removeBook } = useReadingList()
  const inList = isInList(book.id)

  const reviewCount = book.reviews?.length || 0
  const avgRating =
    reviewCount > 0
      ? (book.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
      : null

  const handleToggleList = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (inList) {
      removeBook(book.id)
    } else {
      addBook(book)
    }
  }

  return (
    <Link
      to={`/books/${book.id}`}
      style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          padding: '20px',
          height: '100%',
          boxSizing: 'border-box',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          transition: 'box-shadow 0.15s ease, transform 0.15s ease',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.1)'
          e.currentTarget.style.transform = 'translateY(-2px)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'
          e.currentTarget.style.transform = 'translateY(0)'
        }}
      >
        <div>
          {/* Top row: Genre tag and reading list button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
            {book.genre ? (
              <span
                style={{
                  display: 'inline-block',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  borderRadius: '20px',
                  padding: '2px 10px',
                  fontSize: '0.75rem',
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
              onClick={handleToggleList}
              title={inList ? 'Remove from reading list' : 'Add to reading list'}
              style={{
                border: 'none',
                background: inList ? '#fef3c7' : '#f3f4f6',
                color: inList ? '#b45309' : '#4b5563',
                fontSize: '0.8rem',
                fontWeight: '600',
                padding: '4px 8px',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              {inList ? '✓ Saved' : '+ List'}
            </button>
          </div>

          <h3
            style={{
              fontSize: '1rem',
              fontWeight: '700',
              marginBottom: '4px',
              lineHeight: '1.3',
            }}
          >
            {book.title}
          </h3>

          <p style={{ color: '#6b7280', fontSize: '0.88rem', marginBottom: '14px' }}>
            {book.author}
          </p>
        </div>

        {/* Availability indicator + rating */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '6px',
            fontSize: '0.82rem',
            marginTop: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: isAvailable ? '#16a34a' : '#dc2626',
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            <span style={{ color: isAvailable ? '#16a34a' : '#dc2626' }}>
              {isAvailable
                ? `${book.availableCopies}/${book.totalCopies} available`
                : 'Checked out'}
            </span>
          </div>

          {avgRating && (
            <span style={{ color: '#b45309', fontWeight: '600', fontSize: '0.8rem' }}>
              ★ {avgRating} ({reviewCount})
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

export default BookCard
