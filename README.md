# Library Management System

A full-stack library catalog, borrow-request tracking, book review, and study-space reservation platform built with **NestJS**, **Prisma**, **PostgreSQL (Neon)**, and **React (Vite)**.

Aligned with **UN Sustainable Development Goal 4 (Quality Education)** — promoting equitable community access to books, peer reviews, and quiet shared learning spaces.

---

## Live Deployment

- **Frontend (Render Static Site):** https://library-management-client-3ja5.onrender.com
- **Backend API (Render Web Service):** https://library-management-backend-ad5y.onrender.com
- **Database (Neon PostgreSQL):** Managed PostgreSQL 18 on Neon (`production` branch)

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) and [`render.yaml`](./render.yaml) for full deployment configuration.

---

## Features

### Catalog & Discovery
- Browse the seeded catalog of books and genres with responsive cards, copy availability indicators, and star rating summaries.
- Debounced live search across book titles and authors (`400ms` debounce).
- Filter by genre and sort alphabetically by title or author.
- Dynamic book detail view (`/books/:id`) with ISBN, availability, and reader reviews.

### Authentication & Role-Based Authorization
- Registration and login (`POST /auth/register`, `POST /auth/login`) with `bcrypt` password hashing and signed JWTs.
- Global `ValidationPipe({ whitelist: true })` and role-based access control (`JwtAuthGuard`, `RolesGuard`, `@Roles(Role.LIBRARIAN)`).
- Route protection on the frontend (`ProtectedRoute` for patrons, `LibrarianRoute` for staff).

### Reading List & Borrow Tracking
- Persistent client-side Reading List (`ReadingListContext` + `useReducer` + `localStorage`), automatically merging guest items upon sign-in.
- One-click borrow request submission (`POST /borrow-requests`) snapshotting `bookTitle` and `bookAuthor` onto `BorrowRequest`.
- Patron request history & cancellation (`/reading-list`).
- Authoritative server-side overdue fine calculation (`calculateFine` in `api/src/borrow-requests/fine-calculator.ts`).

### Study Space Reservations & Weekly Calendar (Advanced Feature)
- Real study spaces seeded in PostgreSQL (`GET /spaces`) and server-side overlap conflict detection (`ConflictException` / `409 Conflict`).
- Interactive 7-day Visual Weekly Space Calendar (`GET /bookings/calendar`) showing open vs. reserved time slots across rooms.

### Book Reviews & Star Ratings (Advanced Feature)
- Authenticated patrons can publish or update 1–5 star ratings and written reviews per book (`POST /books/:bookId/reviews`, `DELETE /books/:bookId/reviews/:reviewId`).
- Average ratings displayed across catalog cards and book detail pages.

### Librarian Admin Suite
- Protected `/manage/*` and `/admin/*` views for managing Books, Genres, Borrow Requests (approve, issue, mark overdue, return with auto-calculated fines), and Space Bookings.

---

## Tech Stack

- **Backend:** NestJS 12, TypeScript, Prisma ORM 6, Passport + JWT (`passport-jwt`), `bcrypt`, `class-validator`, `@nestjs/throttler`
- **Database:** PostgreSQL (Neon Serverless Postgres)
- **Frontend:** React 19, React Router DOM 7, Axios, Vite 6
- **Testing:** Vitest + SWC, NestJS Testing (`@nestjs/testing`), Supertest
- **API Docs:** Postman Collection in [`docs/postman_collection.json`](./docs/postman_collection.json)

---

## Setup Instructions

### Prerequisites
- Node.js 20+ (LTS)
- A PostgreSQL database URL (Neon or Supabase)

### 1. Backend (`api/`)

```bash
cd api
npm install
cp .env.example .env    # add DATABASE_URL, JWT_SECRET, and CORS_ORIGIN
npx prisma migrate dev  # apply migrations and generate Prisma Client
npx prisma db seed      # seed 4 genres, 16 books, 2 users, 1 review, 6 study spaces
npm run start:dev       # starts on http://localhost:3000
```

**Default Seeded Accounts:**
- **Librarian:** `librarian@library.test` / `librarian123`
- **Patron:** `patron@library.test` / `patron123`

### 2. Frontend (`client/`)

```bash
cd client
npm install
cp .env.example .env    # set VITE_API_URL=http://localhost:3000
npm run dev             # starts on http://localhost:5173
```

---

## Running Tests

From `api/`:

```bash
# Unit tests (fine calculator, borrow requests, bookings, books, app controller)
npm test

# End-to-end tests (HTTP routing, role guards, DTO validation, booking conflicts, fines)
npm run test:e2e
```

---

## Schema Decisions

### Why Book references Genre instead of embedding it

I gave each Book a `genreId` that points to a row in the Genre table, instead of copying the genre's details inside every book.

I did this because the genre is stored in one place only. If I rename a genre like "Sci-Fi" to "Science Fiction", I change one row and every book is updated. If each book had its own copy, I would have to update them all, and some could end up with the old name.

It also keeps the data safe. The foreign key means a book can't point to a genre that doesn't exist. And since PostgreSQL is a relational database, linking tables with foreign keys is the natural way to model this.

### Other decisions

- I used a `Role` enum (PATRON, LIBRARIAN) so a user can only have one of those two roles. New users default to PATRON.
- `BorrowStatus` and `BookingStatus` enums enforce valid lifecycle states at both TypeScript compile time and PostgreSQL runtime.
- `BorrowRequest` snapshots `bookTitle` and `bookAuthor` alongside a foreign key `bookId` so historical circulation logs stay readable even if catalog metadata changes.
- `isbn`, `email`, and genre `name` are unique so there are no duplicates.
- Books have `totalCopies` and `availableCopies` so borrowing and returning can safely adjust stock inside database transactions.
- The `Review` model links a `Book` and a `User`, and each user can review a book only once (`@@unique([bookId, userId])`).

## Prisma vs. a document database

What felt different is that I had to plan how the tables relate before adding any data. In a document database I could have nested the genre inside each book, but nothing would keep those copies consistent. With Prisma and PostgreSQL, the database enforces the relationships, so the data stays consistent.

---

## Screenshots

> Add screenshots of the live deployed application (Catalog, Book Detail + Reviews, Space Booking Weekly Calendar, and Librarian Admin Dashboard) before final presentation/submission.
