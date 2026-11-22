import { useState, useEffect } from 'react'
import axios from 'axios'
import BookGrid from '../components/BookGrid.jsx'
import SearchBar from '../components/SearchBar.jsx'

const API = import.meta.env.VITE_API_URL

function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [genres, setGenres] = useState([])
  const [sortBy, setSortBy] = useState('title')

  useEffect(() => {
    axios
      .get(`${API}/genres`)
      .then((res) => setGenres(res.data))
      .catch((err) => console.error('Failed to load genres', err))
  }, [])

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Header */}
      <header style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '4px' }}>
          📚 Library Catalog
        </h1>
        <p style={{ color: '#6b7280' }}>Browse, search, and filter our collection</p>
      </header>

      {/* Controls */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '28px',
          alignItems: 'center',
        }}
      >
        <div style={{ flex: '1 1 260px' }}>
          <SearchBar onSearch={setSearch} />
        </div>

        {/* Genre filter */}
        <select
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          style={{
            padding: '10px 14px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            fontSize: '0.95rem',
            background: '#fff',
            cursor: 'pointer',
          }}
        >
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        {/* Sort control (stretch) */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            padding: '10px 14px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            fontSize: '0.95rem',
            background: '#fff',
            cursor: 'pointer',
          }}
        >
          <option value="title">Sort: Title A–Z</option>
          <option value="author">Sort: Author A–Z</option>
        </select>
      </div>

      <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
    </div>
  )
}

export default HomePage
