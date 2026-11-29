import { useState } from 'react'
import { Link } from 'react-router-dom'

const AVAILABLE_SPACES = [
  { id: 'study-room-a', name: 'Quiet Study Room A (1-2 persons)' },
  { id: 'study-room-b', name: 'Quiet Study Room B (1-2 persons)' },
  { id: 'group-collab-1', name: 'Group Collaboration Pod 1 (3-6 persons)' },
  { id: 'group-collab-2', name: 'Group Collaboration Pod 2 (3-6 persons)' },
  { id: 'media-lab', name: 'Digital Media & Podcast Studio (1-4 persons)' },
  { id: 'conference-hall', name: 'Community Conference Hall (10-25 persons)' },
]

function SpaceBookingPage() {
  const [space, setSpace] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [purpose, setPurpose] = useState('')
  const [submittedBooking, setSubmittedBooking] = useState(null)
  const [error, setError] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError(null)

    if (!space) {
      setError('Please select a study space or room.')
      return
    }
    if (!date) {
      setError('Please choose a booking date.')
      return
    }
    if (!startTime || !endTime) {
      setError('Please specify both start and end times.')
      return
    }
    if (startTime >= endTime) {
      setError('End time must be after the start time.')
      return
    }

    const selectedSpaceObj = AVAILABLE_SPACES.find((s) => s.id === space)

    const bookingRecord = {
      id: `bk-${Date.now()}`,
      spaceId: space,
      spaceName: selectedSpaceObj ? selectedSpaceObj.name : space,
      date,
      startTime,
      endTime,
      purpose: purpose.trim() || 'General study / research',
      createdAt: new Date().toISOString(),
    }

    // Save to local storage for user's session history
    try {
      const existing = JSON.parse(localStorage.getItem('spaceBookings') || '[]')
      localStorage.setItem('spaceBookings', JSON.stringify([bookingRecord, ...existing]))
    } catch (err) {
      console.warn('Failed to persist space booking locally', err)
    }

    setSubmittedBooking(bookingRecord)
  }

  const handleReset = () => {
    setSpace('')
    setDate('')
    setStartTime('')
    setEndTime('')
    setPurpose('')
    setSubmittedBooking(null)
    setError(null)
  }

  // Today's date in YYYY-MM-DD for min date
  const todayStr = new Date().toISOString().split('T')[0]

  return (
    <div style={{ maxWidth: '640px', margin: '40px auto', padding: '0 16px' }}>
      <div
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e5e7eb',
          padding: '36px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 6px' }}>
            Book a Study Space
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
            Reserve quiet study rooms, group collaboration pods, and media labs.
          </p>
        </div>

        {submittedBooking ? (
          <div>
            <div
              style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '8px',
                padding: '20px',
                marginBottom: '24px',
                color: '#166534',
              }}
            >
              <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: '700' }}>
                ✓ Booking Confirmed!
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: '0.92rem' }}>
                Your space reservation has been successfully placed.
              </p>
              <div style={{ fontSize: '0.9rem', lineHeight: '1.6', color: '#14532d' }}>
                <div><strong>Space:</strong> {submittedBooking.spaceName}</div>
                <div><strong>Date:</strong> {submittedBooking.date}</div>
                <div><strong>Time:</strong> {submittedBooking.startTime} – {submittedBooking.endTime}</div>
                <div><strong>Purpose:</strong> {submittedBooking.purpose}</div>
                <div><strong>Reference:</strong> {submittedBooking.id}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={handleReset}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#374151',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Book Another Space
              </button>
              <Link
                to="/"
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '11px',
                  borderRadius: '8px',
                  background: '#2563eb',
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  textDecoration: 'none',
                  boxSizing: 'border-box',
                }}
              >
                Back to Catalog
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  color: '#dc2626',
                  fontSize: '0.88rem',
                  marginBottom: '20px',
                }}
              >
                {error}
              </div>
            )}

            {/* Space Dropdown */}
            <div style={{ marginBottom: '18px' }}>
              <label
                htmlFor="space-select"
                style={{
                  display: 'block',
                  fontSize: '0.86rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px',
                }}
              >
                Select Space / Room
              </label>
              <select
                id="space-select"
                value={space}
                onChange={(e) => setSpace(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                  background: '#fff',
                  cursor: 'pointer',
                }}
              >
                <option value="">-- Choose a study room or space --</option>
                {AVAILABLE_SPACES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Input */}
            <div style={{ marginBottom: '18px' }}>
              <label
                htmlFor="booking-date"
                style={{
                  display: 'block',
                  fontSize: '0.86rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px',
                }}
              >
                Booking Date
              </label>
              <input
                id="booking-date"
                type="date"
                required
                min={todayStr}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                  background: '#fff',
                }}
              />
            </div>

            {/* Start and End Times */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
              <div>
                <label
                  htmlFor="start-time"
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px',
                  }}
                >
                  Start Time
                </label>
                <input
                  id="start-time"
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #d1d5db',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box',
                    background: '#fff',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="end-time"
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px',
                  }}
                >
                  End Time
                </label>
                <input
                  id="end-time"
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #d1d5db',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box',
                    background: '#fff',
                  }}
                />
              </div>
            </div>

            {/* Purpose */}
            <div style={{ marginBottom: '24px' }}>
              <label
                htmlFor="booking-purpose"
                style={{
                  display: 'block',
                  fontSize: '0.86rem',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px',
                }}
              >
                Purpose / Project (Optional)
              </label>
              <input
                id="booking-purpose"
                type="text"
                placeholder="e.g. Distributed systems study group"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                  background: '#fff',
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: '#2563eb',
                color: '#ffffff',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Confirm Reservation
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default SpaceBookingPage
