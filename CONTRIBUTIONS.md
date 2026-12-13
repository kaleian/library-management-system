# Contributions Log (Solo Track)

**Contributor:** Kale Ian (`kaleian`)  
**Role:** Solo Full-Stack Developer

## Weekly Breakdown

### Week 1 — Data Layer & Database Foundation
- Configured NestJS + Prisma 6 workspace and connected PostgreSQL via Neon.
- Modeled `Role`, `User`, `Genre`, `Book`, and `Review` in [`api/prisma/schema.prisma`](api/prisma/schema.prisma) with foreign keys, unique constraints, and indexes.
- Created idempotent catalog seed script ([`api/prisma/seed.ts`](api/prisma/seed.ts)) and documented relational schema decisions in [`README.md`](README.md).

### Week 2 — Catalog CRUD, DTO Validation & JWT Authentication
- Built Genres and Books modules with search, genre filtering, pagination, conflict handling (`409`), and validation DTOs.
- Implemented JWT authentication (`bcrypt` hashing, `JwtStrategy`, `JwtAuthGuard`, `RolesGuard`, `@Roles()`, `GET /users/profile`).
- Configured global `ValidationPipe({ whitelist: true })` and CORS in [`api/src/main.ts`](api/src/main.ts), and authored [`docs/postman_collection.json`](docs/postman_collection.json).

### Week 3 — React Catalog & Search Frontend
- Scaffolded Vite + React client in `client/` with `react-router-dom` routes (`/` and `/books/:id`).
- Built composable UI components (`HomePage`, `BookDetail`, `BookGrid`, `BookCard`, `SearchBar`) with 400ms debounced search, genre filtering, alphabetical sorting, and skeleton loaders.

### Week 4 — Reading List State, Auth Flow & Space Booking UI
- Built `ReadingListContext` using `useReducer` (`ADD_BOOK`, `REMOVE_BOOK`, `CLEAR_LIST`) synced to `localStorage`, including automatic guest list merge on login.
- Created `LoginPage`, `RegisterPage`, `ProtectedRoute`, `LibrarianRoute`, `Navbar`, `ReadingListPage`, `SpaceBookingPage`, plus initial librarian Book & Genre management views.

### Week 5 — Borrow Tracking, Space Booking Conflict Checks & Fine Calculation
- Extended Prisma schema and migrated `BorrowStatus`, `BookingStatus`, `BorrowRequest`, `Space`, and `Booking`.
- Implemented `BorrowRequestsModule` (`POST /borrow-requests` with catalog snapshot, transaction-safe `availableCopies` tracking, and server-side overdue fine calculation via `calculateFine`).
- Implemented `SpacesModule`, `BookingsModule` (two-sided overlap conflict check throwing `409 Conflict`), and librarian-guarded `AdminModule` (`/admin/borrow-requests`, `/admin/bookings`).
- Wired frontend reading list checkout, patron borrow history, live study-space dropdown/bookings, and admin management dashboards (`AdminBorrowRequests`, `AdminBookings`).

### Week 6 — Capstone Integration, Advanced Features, Tests & Deployment Docs
- Implemented **Book Reviews & Star Ratings** end-to-end (`ReviewsModule` + interactive star rating UI in `BookDetail` & average ratings on `BookCard`).
- Implemented **Visual Weekly Space Booking Calendar** (`GET /bookings/calendar` + 7-day interactive schedule on `SpaceBookingPage`).
- Added unit tests (`fine-calculator.spec.ts`, `borrow-requests.service.spec.ts`, `bookings.service.spec.ts`, `books.service.spec.ts`) and integration e2e suite (`api/test/books.e2e-spec.ts`) covering role guards, DTO validation, booking overlaps, and fine calculation.
- Prepared deployment configuration (`CORS_ORIGIN`, `client/vercel.json`, `prisma generate` build hook) and authored `DEPLOYMENT.md` and final `README.md`.
