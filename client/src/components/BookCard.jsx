import { Link } from 'react-router-dom'

function BookCard({ book }) {
  const isAvailable = book.availableCopies > 0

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
        {/* Genre tag */}
        {book.genre && (
          <div
            style={{
              display: 'inline-block',
              background: '#eff6ff',
              color: '#1d4ed8',
              borderRadius: '20px',
              padding: '2px 10px',
              fontSize: '0.75rem',
              fontWeight: '600',
              marginBottom: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {book.genre.name}
          </div>
        )}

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

        {/* Availability indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.82rem',
          }}
        >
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
      </div>
    </Link>
  )
}

export default BookCard
