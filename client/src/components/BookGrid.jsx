import { useState, useEffect } from 'react'
import axios from 'axios'
import BookCard from './BookCard.jsx'

const API = import.meta.env.VITE_API_URL

function BookGrid({ search, genreId, sortBy }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    const params = new URLSearchParams({ limit: 100 })
    if (search) params.set('search', search)
    if (genreId) params.set('genreId', genreId)

    axios
      .get(`${API}/books?${params.toString()}`)
      .then((res) => {
        // API returns { data: Book[], meta: {...} }
        const raw = Array.isArray(res.data) ? res.data : (res.data.data ?? [])
        setBooks(raw)
      })
      .catch((err) => {
        console.error(err)
        setError('Failed to load books. Is the API running?')
      })
      .finally(() => setLoading(false))
  }, [search, genreId])

  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            style={{
              background: '#f3f4f6',
              borderRadius: '12px',
              height: '180px',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div
        style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          padding: '16px 20px',
          color: '#dc2626',
        }}
      >
        {error}
      </div>
    )
  }

  // Client-side sort (stretch)
  const sorted = [...books].sort((a, b) => {
    const field = sortBy === 'author' ? 'author' : 'title'
    return a[field].localeCompare(b[field])
  })

  if (sorted.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#9ca3af',
          fontSize: '1.05rem',
        }}
      >
        No books match your search.
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '20px',
      }}
    >
      {sorted.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  )
}

export default BookGrid
