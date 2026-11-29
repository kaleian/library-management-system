import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

function getAuthHeaders() {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function ManageGenresPage() {
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  const fetchGenres = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(`${API}/genres`)
      setGenres(res.data)
    } catch (err) {
      setError('Failed to load genres: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGenres()
  }, [fetchGenres])

  const flashSuccess = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(null), 3000)
  }

  const slugify = (text) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')

  const handleNameChange = (e) => {
    const val = e.target.value
    setName(val)
    if (!editingId) {
      setSlug(slugify(val))
    }
  }

  const startEdit = (genre) => {
    setEditingId(genre.id)
    setName(genre.name)
    setSlug(genre.slug)
    setFormError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setName('')
    setSlug('')
    setFormError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)

    const payload = { name: name.trim(), slug: slug.trim() || slugify(name) }

    try {
      if (editingId) {
        await axios.patch(`${API}/genres/${editingId}`, payload, { headers: getAuthHeaders() })
        flashSuccess(`"${name}" updated.`)
        cancelEdit()
      } else {
        await axios.post(`${API}/genres`, payload, { headers: getAuthHeaders() })
        flashSuccess(`Genre "${name}" created.`)
        setName('')
        setSlug('')
      }
      fetchGenres()
    } catch (err) {
      const msg = err.response?.data?.message
      setFormError(Array.isArray(msg) ? msg.join(', ') : (msg || 'Something went wrong.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id, genreName) => {
    if (deleteConfirmId !== id) {
      setDeleteConfirmId(id)
      return
    }
    try {
      await axios.delete(`${API}/genres/${id}`, { headers: getAuthHeaders() })
      setDeleteConfirmId(null)
      flashSuccess(`"${genreName}" deleted.`)
      fetchGenres()
    } catch (err) {
      const msg = err.response?.data?.message || err.message
      setError(`Delete failed: ${msg}`)
    }
  }

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 4px' }}>🗂️ Manage Genres</h1>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
            Create, rename, and remove book genres.
          </p>
        </div>
        <Link
          to="/manage/books"
          style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontWeight: '600', fontSize: '0.9rem', textDecoration: 'none' }}
        >
          ← Manage Books
        </Link>
      </div>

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

      {/* Form */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '28px', marginBottom: '28px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: '700', margin: '0 0 20px' }}>
          {editingId ? '✏️ Edit Genre' : '+ Add New Genre'}
        </h2>

        {formError && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', color: '#dc2626', fontSize: '0.88rem', marginBottom: '16px' }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
            <div>
              <label htmlFor="genre-name" style={labelStyle}>Genre Name *</label>
              <input
                id="genre-name"
                required
                value={name}
                onChange={handleNameChange}
                placeholder="e.g. Historical Fiction"
                style={inputStyle}
              />
            </div>
            <div>
              <label htmlFor="genre-slug" style={labelStyle}>Slug (auto-generated)</label>
              <input
                id="genre-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. historical-fiction"
                style={{ ...inputStyle, color: '#6b7280' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: submitting ? '#93c5fd' : '#2563eb', color: '#fff', fontWeight: '700', fontSize: '0.95rem', cursor: submitting ? 'not-allowed' : 'pointer' }}
            >
              {submitting ? 'Saving…' : editingId ? 'Save Changes' : 'Create Genre'}
            </button>
            {editingId && (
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

      {/* Genres List */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: '700', margin: '0 0 16px' }}>
          All Genres ({genres.length})
        </h2>

        {loading ? (
          <div style={{ color: '#6b7280' }}>Loading…</div>
        ) : genres.length === 0 ? (
          <div style={{ color: '#9ca3af', textAlign: 'center', padding: '32px 0' }}>No genres yet. Add one above!</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {genres.map((genre) => (
              <div
                key={genre.id}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: '8px', border: '1px solid #f3f4f6', background: '#fafafa' }}
              >
                <div>
                  <span style={{ fontWeight: '700', color: '#111827', fontSize: '0.97rem' }}>{genre.name}</span>
                  <span style={{ color: '#9ca3af', fontSize: '0.8rem', marginLeft: '10px', fontFamily: 'monospace' }}>{genre.slug}</span>
                  {genre._count?.books !== undefined && (
                    <span style={{ marginLeft: '10px', fontSize: '0.8rem', color: '#6b7280' }}>
                      ({genre._count.books} {genre._count.books === 1 ? 'book' : 'books'})
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => startEdit(genre)} style={btnSmallBlue}>Edit</button>
                  <button
                    onClick={() => handleDelete(genre.id, genre.name)}
                    style={deleteConfirmId === genre.id ? btnSmallRedConfirm : btnSmallRed}
                    title={genre._count?.books > 0 ? `Cannot delete — ${genre._count.books} books assigned` : 'Delete genre'}
                    disabled={genre._count?.books > 0 && deleteConfirmId !== genre.id}
                  >
                    {deleteConfirmId === genre.id ? 'Confirm?' : 'Delete'}
                  </button>
                  {deleteConfirmId === genre.id && (
                    <button onClick={() => setDeleteConfirmId(null)} style={btnSmallGray}>Cancel</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: '0.84rem', fontWeight: '600', color: '#374151', marginBottom: '5px' }
const inputStyle = { width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.93rem', boxSizing: 'border-box', background: '#fff', outline: 'none' }
const btnSmallBlue = { padding: '5px 12px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '0.82rem', fontWeight: '600', cursor: 'pointer' }
const btnSmallRed = { padding: '5px 12px', borderRadius: '6px', border: '1px solid #fecaca', background: '#fff', color: '#dc2626', fontSize: '0.82rem', fontWeight: '600', cursor: 'pointer' }
const btnSmallRedConfirm = { padding: '5px 12px', borderRadius: '6px', border: 'none', background: '#dc2626', color: '#fff', fontSize: '0.82rem', fontWeight: '600', cursor: 'pointer' }
const btnSmallGray = { padding: '5px 10px', borderRadius: '6px', border: '1px solid #d1d5db', background: '#fff', color: '#6b7280', fontSize: '0.82rem', fontWeight: '600', cursor: 'pointer' }

export default ManageGenresPage
