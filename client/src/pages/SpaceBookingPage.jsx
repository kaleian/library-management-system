import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

function getToken() {
  return localStorage.getItem('token') || localStorage.getItem('access_token')
}

function formatDate(d) {
  return d.toISOString().split('T')[0]
}

function getWeekDates(weekOffset = 0) {
  const base = new Date()
  base.setHours(0, 0, 0, 0)
  base.setDate(base.getDate() + weekOffset * 7)
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(base)
    day.setDate(base.getDate() + i)
    return {
      iso: formatDate(day),
      dayName: day.toLocaleDateString('en-US', { weekday: 'short' }),
      label: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }
  })
}

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([])
  const [loadingSpaces, setLoadingSpaces] = useState(true)
  const [spaceId, setSpaceId] = useState('')
  const [date, setDate] = useState(formatDate(new Date()))
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('11:00')
  const [purpose, setPurpose] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedBooking, setSubmittedBooking] = useState(null)
  const [error, setError] = useState(null)

  // Weekly calendar view + my bookings
  const [weekOffset, setWeekOffset] = useState(0)
  const [calendarBookings, setCalendarBookings] = useState([])
  const [myBookings, setMyBookings] = useState([])
  const navigate = useNavigate()

  const weekDates = getWeekDates(weekOffset)
  const startDate = weekDates[0].iso
  const endDate = weekDates[6].iso

  useEffect(() => {
    setLoadingSpaces(true)
    axios
      .get(`${API}/spaces`)
      .then((res) => setSpaces(res.data))
      .catch((err) => {
        console.error('Failed to load spaces:', err)
        setError('Unable to load library study spaces.')
      })
      .finally(() => setLoadingSpaces(false))
  }, [])

  const fetchCalendar = useCallback(async () => {
    try {
      const params = new URLSearchParams({ startDate, endDate })
      if (spaceId) params.set('spaceId', spaceId)
      const res = await axios.get(`${API}/bookings/calendar?${params.toString()}`)
      setCalendarBookings(res.data)
    } catch (err) {
      console.error('Failed to load space calendar:', err)
    }
  }, [startDate, endDate, spaceId])

  const fetchMyBookings = useCallback(async () => {
    const token = getToken()
    if (!token) {
      setMyBookings([])
      return
    }
    try {
      const res = await axios.get(`${API}/bookings/my`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setMyBookings(res.data)
    } catch (err) {
      console.error('Failed to load user bookings:', err)
    }
  }, [])

  useEffect(() => {
    fetchCalendar()
  }, [fetchCalendar])

  useEffect(() => {
    fetchMyBookings()
  }, [fetchMyBookings])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const token = getToken()
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/booking' } } })
      return
    }

    if (!spaceId) {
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

    setSubmitting(true)
    try {
      const res = await axios.post(
        `${API}/bookings`,
        {
          spaceId: Number(spaceId),
          date,
          startTime,
          endTime,
          purpose: purpose.trim() || undefined,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setSubmittedBooking(res.data)
      fetchCalendar()
      fetchMyBookings()
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login', { state: { from: { pathname: '/booking' } } })
        return
      }
      const msg = err.response?.data?.message || 'Failed to create booking.'
      setError(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancelBooking = async (bookingId) => {
    const token = getToken()
    if (!token) return
    try {
      await axios.patch(
        `${API}/bookings/${bookingId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      )
      fetchCalendar()
      fetchMyBookings()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to cancel booking.'
      setError(Array.isArray(msg) ? msg.join(', ') : msg)
    }
  }

  const handleReset = () => {
    setSubmittedBooking(null)
    setError(null)
    setPurpose('')
  }

  const todayStr = formatDate(new Date())

  return (
    <div style={{ maxWidth: '1080px', margin: '36px auto', padding: '0 16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '28px', alignItems: 'start' }}>
        {/* Left: Controlled Booking Form */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            padding: '32px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          }}
        >
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: '700', margin: '0 0 6px' }}>
              🗓️ Book a Study Space
            </h1>
            <p style={{ color: '#6b7280', fontSize: '0.92rem', margin: 0 }}>
              Reserve quiet study rooms, collaboration pods, and media labs.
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
                  Your reservation is live and locked against double-booking.
                </p>
                <div style={{ fontSize: '0.9rem', lineHeight: '1.7', color: '#14532d' }}>
                  <div><strong>Space:</strong> {submittedBooking.space?.name}</div>
                  <div><strong>Date:</strong> {submittedBooking.date}</div>
                  <div><strong>Time:</strong> {submittedBooking.startTime} – {submittedBooking.endTime}</div>
                  {submittedBooking.purpose && (
                    <div><strong>Purpose:</strong> {submittedBooking.purpose}</div>
                  )}
                  <div><strong>Booking ID:</strong> #{submittedBooking.id}</div>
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
                    fontWeight: '600',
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
                  value={spaceId}
                  onChange={(e) => setSpaceId(e.target.value)}
                  disabled={loadingSpaces}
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
                  <option value="">
                    {loadingSpaces ? 'Loading spaces…' : '-- Choose a study room or space --'}
                  </option>
                  {spaces.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.capacity} {s.capacity === 1 ? 'seat' : 'seats'}
                      {s.location ? ` · ${s.location}` : ''})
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
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: submitting ? '#93c5fd' : '#2563eb',
                  color: '#ffffff',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                }}
              >
                {submitting ? 'Checking Availability…' : 'Confirm Reservation'}
              </button>
            </form>
          )}
        </div>

        {/* Right: Visual Weekly Booking Calendar */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            padding: '28px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '700', margin: '0 0 2px' }}>
                Weekly Space Calendar
              </h2>
              <p style={{ color: '#6b7280', fontSize: '0.84rem', margin: 0 }}>
                {spaceId
                  ? `Showing booked slots for ${spaces.find((s) => String(s.id) === String(spaceId))?.name || 'selected room'}`
                  : 'Showing all confirmed room bookings (click a day to select date)'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
                disabled={weekOffset === 0}
                style={calBtnStyle(weekOffset === 0)}
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                style={calBtnStyle(false)}
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                style={calBtnStyle(false)}
              >
                Next →
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '10px' }}>
            {weekDates.map((day) => {
              const daySlots = calendarBookings.filter((b) => b.date === day.iso)
              const isSelected = date === day.iso
              return (
                <div
                  key={day.iso}
                  onClick={() => setDate(day.iso)}
                  style={{
                    borderRadius: '8px',
                    border: isSelected ? '2px solid #2563eb' : '1px solid #e5e7eb',
                    background: isSelected ? '#eff6ff' : '#fafafa',
                    padding: '10px',
                    cursor: 'pointer',
                    minHeight: '110px',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase' }}>
                    {day.dayName}
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: '700', color: '#111827', marginBottom: '8px' }}>
                    {day.label}
                  </div>
                  {daySlots.length === 0 ? (
                    <div style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: '600' }}>
                      All open
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {daySlots.map((slot) => (
                        <div
                          key={slot.id}
                          style={{
                            background: '#fee2e2',
                            color: '#991b1b',
                            borderRadius: '4px',
                            padding: '3px 6px',
                            fontSize: '0.72rem',
                            fontWeight: '600',
                          }}
                          title={`${slot.space?.name || 'Space'}: ${slot.startTime} - ${slot.endTime}`}
                        >
                          {slot.startTime}–{slot.endTime}
                          {!spaceId && slot.space?.name && (
                            <div style={{ fontSize: '0.66rem', opacity: 0.85, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {slot.space.name}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* My Bookings */}
      {myBookings.length > 0 && (
        <div style={{ marginTop: '36px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0 0 14px' }}>
            My Space Reservations
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '14px' }}>
            {myBookings.map((b) => {
              const isConfirmed = b.status === 'CONFIRMED'
              return (
                <div
                  key={b.id}
                  style={{
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    padding: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '700', color: '#111827' }}>
                      {b.space?.name || `Space #${b.spaceId}`}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: '#4b5563', marginTop: '2px' }}>
                      {b.date} · {b.startTime}–{b.endTime}
                    </div>
                    <span
                      style={{
                        display: 'inline-block',
                        marginTop: '6px',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '0.74rem',
                        fontWeight: '700',
                        background: isConfirmed ? '#f0fdf4' : '#f3f4f6',
                        color: isConfirmed ? '#15803d' : '#6b7280',
                      }}
                    >
                      {b.status}
                    </span>
                  </div>

                  {isConfirmed && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b.id)}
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
                      Cancel
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

const calBtnStyle = (disabled) => ({
  padding: '5px 10px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  background: disabled ? '#f9fafb' : '#ffffff',
  color: disabled ? '#9ca3af' : '#374151',
  fontSize: '0.8rem',
  fontWeight: '600',
  cursor: disabled ? 'not-allowed' : 'pointer',
})

export default SpaceBookingPage
