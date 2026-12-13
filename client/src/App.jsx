import { Routes, Route } from 'react-router-dom'
import { ReadingListProvider } from './context/ReadingListContext.jsx'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LibrarianRoute from './components/LibrarianRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import BookDetail from './pages/BookDetail.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import SpaceBookingPage from './pages/SpaceBookingPage.jsx'
import ReadingListPage from './pages/ReadingListPage.jsx'
import ManageBooksPage from './pages/ManageBooksPage.jsx'
import ManageGenresPage from './pages/ManageGenresPage.jsx'
import AdminBorrowRequests from './pages/admin/AdminBorrowRequests.jsx'
import AdminBookings from './pages/admin/AdminBookings.jsx'

function App() {
  return (
    <ReadingListProvider>
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reading-list" element={<ReadingListPage />} />

        {/* Protected: any authenticated user */}
        <Route
          path="/booking"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/book-space"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/spaces"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />

        {/* Protected: LIBRARIAN only */}
        <Route
          path="/manage/books"
          element={
            <LibrarianRoute>
              <ManageBooksPage />
            </LibrarianRoute>
          }
        />
        <Route
          path="/admin/books"
          element={
            <LibrarianRoute>
              <ManageBooksPage />
            </LibrarianRoute>
          }
        />
        <Route
          path="/manage/genres"
          element={
            <LibrarianRoute>
              <ManageGenresPage />
            </LibrarianRoute>
          }
        />
        <Route
          path="/manage/borrows"
          element={
            <LibrarianRoute>
              <AdminBorrowRequests />
            </LibrarianRoute>
          }
        />
        <Route
          path="/admin/borrow-requests"
          element={
            <LibrarianRoute>
              <AdminBorrowRequests />
            </LibrarianRoute>
          }
        />
        <Route
          path="/manage/bookings"
          element={
            <LibrarianRoute>
              <AdminBookings />
            </LibrarianRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <LibrarianRoute>
              <AdminBookings />
            </LibrarianRoute>
          }
        />
      </Routes>
    </ReadingListProvider>
  )
}

export default App
