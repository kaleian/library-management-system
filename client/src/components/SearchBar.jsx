import { useState, useEffect } from 'react'

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')

  // Debounce: wait 400ms after the user stops typing before calling onSearch
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query.trim())
    }, 400)

    // Cleanup: cancel the previous timer on every new keystroke
    return () => clearTimeout(timer)
  }, [query])

  return (
    <div style={{ position: 'relative' }}>
      <span
        style={{
          position: 'absolute',
          left: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: '#9ca3af',
          pointerEvents: 'none',
          fontSize: '1rem',
        }}
      >
        🔍
      </span>
      <input
        type="text"
        placeholder="Search by title or author…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{
          width: '100%',
          padding: '10px 14px 10px 36px',
          borderRadius: '8px',
          border: '1px solid #d1d5db',
          fontSize: '0.95rem',
          outline: 'none',
          boxSizing: 'border-box',
          background: '#fff',
        }}
        onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
        onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
      />
    </div>
  )
}

export default SearchBar
