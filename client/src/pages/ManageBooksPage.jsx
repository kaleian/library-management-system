import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

function getAuthHeaders() {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const EMPTY_FORM = {
  title: '',
  author: '',
  isbn: '',
  genreId: '',
  totalCopies: 1,
  availableCopies: 1,
}

function ManageBooksPage() {
  const [books, setBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Form state
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)

  // Search/filter
  const [search, setSearch] = useState('')
  const [filterGenre, setFilterGenre] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const fetchBooks = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ limit: 200 })
      if (search) params.set('search', search)
      if (filterGenre) params.set('genreId', filterGenre)
      const res = await axios.get(`${API}/books?${params}`)
      const raw = Array.isArray(res.data) ? res.data : (res.data.data ?? [])
      setBooks(raw)
    } catch (err) {
      setError('Failed to load books: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }, [search, filterGenre])

  useEffect(() => {
    axios.get(`${API}/genres`).then((r) => setGenres(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  const flashSuccess = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 3000)
  }

  const handleFormChange = (e) => {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseInt(value, 10)) : value,
    }))
  }

  const startEdit = (book) => {
    setEditingId(book.id)
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      genreId: book.genreId,
      totalCopies: book.totalCopies,
      availableCopies: book.availableCopies,
    })
    setFormError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)

    const payload = {
      ...form,
      genreId: parseInt(form.genreId, 10),
      totalCopies: parseInt(form.totalCopies, 10) || 1,
      availableCopies: parseInt(form.availableCopies, 10) || 1,
    }

    try {
      if (editingId) {
        await axios.patch(`${API}/books/${editingId}`, payload, { headers: getAuthHeaders() })
        flashSuccess(`"${form.title}" updated successfully.`)
        cancelEdit()
      } else {
        await axios.post(`${API}/books`, payload, { headers: getAuthHeaders() })
        flashSuccess(`"${form.title}" added to the catalog.`)
        setForm(EMPTY_FORM)
      }
      fetchBooks()
    } catch (err) {
      const msg = err.response?.data?.message
      setFormError(Array.isArray(msg) ? msg.join(', ') : (msg || 'Something went wrong.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id, title) => {
    if (deleteConfirmId !== id) {
      setDeleteConfirmId(id)
      return
    }
    try {
      await axios.delete(`${API}/books/${id}`, { headers: getAuthHeaders() })
      setDeleteConfirmId(null)
      flashSuccess(`"${title}" removed from the catalog.`)
      fetchBooks()
    } catch (err) {
      setError('Delete failed: ' + (err.response?.data?.message || err.message))
    }
  }

  const isEditing = editingId !== null

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 4px' }}>📚 Manage Books</h1>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
            Add, edit, and remove books from the catalog.
          </p>
        </div>
        <Link
          to="/manage/genres"
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            background: '#fff',
            color: '#374151',
            fontWeight: '600',
            fontSize: '0.9rem',
            textDecoration: 'none',
          }}
        >
          Manage Genres →
        </Link>
      </div>

      {/* Success / Error banners */}
      {success && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 16px', color: '#166534', marginBottom: '20px', fontWeight: '600' }}>
          ✓ {success}
        </div>
      )}
      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 16px', color: '#dc2626', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {/* Add / Edit Form */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '28px', marginBottom: '32px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: '700', margin: '0 0 20px' }}>
          {isEditing ? '✏️ Edit Book' : '+ Add New Book'}
        </h2>

        {formError && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', color: '#dc2626', fontSize: '0.88rem', marginBottom: '18px' }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            {/* Title */}
            <div>
              <label style={labelStyle} htmlFor="title">Title *</label>
              <input id="title" name="title" required value={form.title} onChange={handleFormChange} style={inputStyle} placeholder="e.g. Dune" />
            </div>

            {/* Author */}
            <div>
              <label style={labelStyle} htmlFor="author">Author *</label>
              <input id="author" name="author" required value={form.author} onChange={handleFormChange} style={inputStyle} placeholder="e.g. Frank Herbert" />
            </div>

            {/* ISBN */}
            <div>
              <label style={labelStyle} htmlFor="isbn">ISBN *</label>
              <input id="isbn" name="isbn" required value={form.isbn} onChange={handleFormChange} style={inputStyle} placeholder="e.g. 9780441013593" />
            </div>

            {/* Genre */}
            <div>
              <label style={labelStyle} htmlFor="genreId">Genre *</label>
              <select id="genreId" name="genreId" required value={form.genreId} onChange={handleFormChange} style={inputStyle}>
                <option value="">— Select genre —</option>
                {genres.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            {/* Total Copies */}
            <div>
              <label style={labelStyle} htmlFor="totalCopies">Total Copies</label>
              <input id="totalCopies" name="totalCopies" type="number" min="1" value={form.totalCopies} onChange={handleFormChange} style={inputStyle} />
            </div>

            {/* Available Copies */}
            <div>
              <label style={labelStyle} htmlFor="availableCopies">Available Copies</label>
              <input id="availableCopies" name="availableCopies" type="number" min="0" value={form.availableCopies} onChange={handleFormChange} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: submitting ? '#93c5fd' : '#2563eb', color: '#fff', fontWeight: '700', fontSize: '0.95rem', cursor: submitting ? 'not-allowed' : 'pointer' }}
            >
              {submitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Add Book'}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={cancelEdit}
                style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontWeight: '600', fontSize: '0.95rem', cursor: 'pointer' }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Book List */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0, flex: '0 0 auto' }}>
            Catalog ({books.length} books)
          </h2>
          <input
            type="text"
            placeholder="🔍 Search title or author…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ ...inputStyle, flex: '1 1 200px', margin: 0 }}
          />
          <select value={filterGenre} onChange={(e) => setFilterGenre(e.target.value)} style={{ ...inputStyle, flex: '0 0 auto', margin: 0, minWidth: '140px' }}>
            <option value="">All Genres</option>
            {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>

        {loading ? (
          <div style={{ color: '#6b7280', padding: '20px 0' }}>Loading books…</div>
        ) : books.length === 0 ? (
          <div style={{ color: '#9ca3af', padding: '40px 0', textAlign: 'center' }}>No books found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e5e7eb', background: '#f9fafb' }}>
                  {['Title', 'Author', 'Genre', 'Copies', 'Actions'].map((h) => (
                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: '700', color: '#374151', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id} style={{ borderBottom: '1px solid #f3f4f6' }} onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.background = ''}>
                    <td style={{ padding: '10px 12px', fontWeight: '600', maxWidth: '220px' }}>
                      <Link to={`/books/${book.id}`} style={{ color: '#1d4ed8', textDecoration: 'none' }}>{book.title}</Link>
                    </td>
                    <td style={{ padding: '10px 12px', color: '#6b7280' }}>{book.author}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ background: '#eff6ff', color: '#1d4ed8', borderRadius: '12px', padding: '2px 8px', fontSize: '0.75rem', fontWeight: '600' }}>
                        {book.genre?.name ?? '—'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ color: book.availableCopies > 0 ? '#16a34a' : '#dc2626', fontWeight: '600' }}>
                        {book.availableCopies}/{book.totalCopies}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => startEdit(book)} style={btnSmallBlue}>Edit</button>
                        <button
                          onClick={() => handleDelete(book.id, book.title)}
                          style={deleteConfirmId === book.id ? btnSmallRedConfirm : btnSmallRed}
                        >
                          {deleteConfirmId === book.id ? 'Confirm?' : 'Delete'}
                        </button>
                        {deleteConfirmId === book.id && (
                          <button onClick={() => setDeleteConfirmId(null)} style={btnSmallGray}>Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const labelStyle = {
  display: 'block',
  fontSize: '0.84rem',
  fontWeight: '600',
  color: '#374151',
  marginBottom: '5px',
}

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  fontSize: '0.93rem',
  boxSizing: 'border-box',
  background: '#fff',
  outline: 'none',
}

const btnSmallBlue = {
  padding: '5px 12px',
  borderRadius: '6px',
  border: 'none',
  background: '#2563eb',
  color: '#fff',
  fontSize: '0.82rem',
  fontWeight: '600',
  cursor: 'pointer',
}

const btnSmallRed = {
  padding: '5px 12px',
  borderRadius: '6px',
  border: '1px solid #fecaca',
  background: '#fff',
  color: '#dc2626',
  fontSize: '0.82rem',
  fontWeight: '600',
  cursor: 'pointer',
}

const btnSmallRedConfirm = {
  padding: '5px 12px',
  borderRadius: '6px',
  border: 'none',
  background: '#dc2626',
  color: '#fff',
  fontSize: '0.82rem',
  fontWeight: '600',
  cursor: 'pointer',
}

const btnSmallGray = {
  padding: '5px 10px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  background: '#fff',
  color: '#6b7280',
  fontSize: '0.82rem',
  fontWeight: '600',
  cursor: 'pointer',
}

export default ManageBooksPage
