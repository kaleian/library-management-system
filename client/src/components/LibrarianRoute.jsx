import { Navigate, useLocation } from 'react-router-dom'

/**
 * Guards a route so only authenticated LIBRARIAN accounts can access it.
 * Patrons who are logged in are redirected to / with an "access denied" hint.
 * Unauthenticated visitors go to /login.
 */
function LibrarianRoute({ children }) {
  const location = useLocation()
  const token = localStorage.getItem('token') || localStorage.getItem('access_token')

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    if (user?.role !== 'LIBRARIAN') {
      return <Navigate to="/" state={{ accessDenied: true }} replace />
    }
  } catch {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default LibrarianRoute
