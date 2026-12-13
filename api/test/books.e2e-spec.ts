import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { BookingStatus, BorrowStatus, Role } from '@prisma/client';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Library API Integration (e2e)', () => {
  let app: INestApplication<App>;
  let jwtService: JwtService;
  let librarianToken: string;
  let patronToken: string;

  const createInMemoryPrisma = () => {
    const users = [
      {
        id: 1,
        email: 'librarian@library.test',
        name: 'Lina Librarian',
        role: Role.LIBRARIAN,
        createdAt: new Date(),
      },
      {
        id: 2,
        email: 'patron@library.test',
        name: 'Pat Patron',
        role: Role.PATRON,
        createdAt: new Date(),
      },
    ];

    const genres = [{ id: 1, name: 'Science Fiction', slug: 'science-fiction' }];

    const books: any[] = [
      {
        id: 1,
        title: 'Dune',
        author: 'Frank Herbert',
        isbn: '9780441013593',
        totalCopies: 3,
        availableCopies: 3,
        genreId: 1,
      },
    ];

    const spaces = [
      {
        id: 1,
        name: 'Quiet Study Room A',
        description: 'Quiet room',
        capacity: 2,
        location: 'Floor 2',
      },
    ];

    const bookings: any[] = [];
    const borrowRequests: any[] = [];
    const reviews: any[] = [];

    const mockPrisma: any = {
      $connect: vi.fn().mockResolvedValue(undefined),
      $disconnect: vi.fn().mockResolvedValue(undefined),
      $transaction: vi.fn(async (arg: any) => {
        if (typeof arg === 'function') {
          return arg(mockPrisma);
        }
        return Promise.all(arg);
      }),
      user: {
        findUnique: vi.fn(async ({ where }: any) => {
          return (
            users.find(
              (u) =>
                (where.id !== undefined && u.id === where.id) ||
                (where.email !== undefined && u.email === where.email),
            ) ?? null
          );
        }),
      },
      book: {
        findMany: vi.fn(async ({ where }: any = {}) => {
          let res = [...books];
          if (where?.id?.in) {
            res = res.filter((b) => where.id.in.includes(b.id));
          }
          if (where?.genreId) {
            res = res.filter((b) => b.genreId === where.genreId);
          }
          return res.map((b) => ({
            ...b,
            genre: genres.find((g) => g.id === b.genreId) ?? null,
            reviews: reviews.filter((r) => r.bookId === b.id),
          }));
        }),
        count: vi.fn(async () => books.length),
        findUnique: vi.fn(async ({ where }: any) => {
          const book =
            books.find(
              (b) =>
                (where.id !== undefined && b.id === where.id) ||
                (where.isbn !== undefined && b.isbn === where.isbn),
            ) ?? null;
          if (!book) return null;
          return {
            ...book,
            genre: genres.find((g) => g.id === book.genreId) ?? null,
            reviews: reviews.filter((r) => r.bookId === book.id),
          };
        }),
        create: vi.fn(async ({ data }: any) => {
          const created = { id: books.length + 1, ...data };
          books.push(created);
          return {
            ...created,
            genre: genres.find((g) => g.id === created.genreId) ?? null,
          };
        }),
        update: vi.fn(async ({ where, data }: any) => {
          const book = books.find((b) => b.id === where.id);
          if (!book) return null;
          if (data.availableCopies?.decrement) {
            book.availableCopies -= data.availableCopies.decrement;
          } else if (data.availableCopies?.increment) {
            book.availableCopies += data.availableCopies.increment;
          } else {
            Object.assign(book, data);
          }
          return book;
        }),
      },
      space: {
        findMany: vi.fn(async () => spaces),
        findUnique: vi.fn(async ({ where }: any) => {
          return spaces.find((s) => s.id === where.id) ?? null;
        }),
      },
      booking: {
        findFirst: vi.fn(async ({ where }: any) => {
          return (
            bookings.find(
              (b) =>
                b.spaceId === where.spaceId &&
                b.date === where.date &&
                b.status === where.status &&
                b.startTime < where.startTime.lt &&
                b.endTime > where.endTime.gt,
            ) ?? null
          );
        }),
        findMany: vi.fn(async ({ where }: any = {}) => {
          return bookings
            .filter((b) => (!where?.userId ? true : b.userId === where.userId))
            .map((b) => ({
              ...b,
              space: spaces.find((s) => s.id === b.spaceId),
              user: users.find((u) => u.id === b.userId),
            }));
        }),
        create: vi.fn(async ({ data }: any) => {
          const created = {
            id: bookings.length + 1,
            ...data,
            createdAt: new Date(),
          };
          bookings.push(created);
          return {
            ...created,
            space: spaces.find((s) => s.id === created.spaceId),
            user: users.find((u) => u.id === created.userId),
          };
        }),
      },
      borrowRequest: {
        create: vi.fn(async ({ data }: any) => {
          const created = {
            id: borrowRequests.length + 1,
            requestDate: new Date(),
            dueDate: null,
            returnDate: null,
            fineAmount: 0,
            ...data,
          };
          borrowRequests.push(created);
          return {
            ...created,
            book: books.find((b) => b.id === created.bookId),
          };
        }),
        findMany: vi.fn(async ({ where }: any = {}) => {
          return borrowRequests
            .filter((r) => (!where?.status ? true : r.status === where.status))
            .filter((r) => (!where?.userId ? true : r.userId === where.userId))
            .map((r) => ({
              ...r,
              user: users.find((u) => u.id === r.userId),
              book: books.find((b) => b.id === r.bookId),
            }));
        }),
        findUnique: vi.fn(async ({ where }: any) => {
          const req = borrowRequests.find((r) => r.id === where.id);
          if (!req) return null;
          return {
            ...req,
            book: books.find((b) => b.id === req.bookId),
          };
        }),
        update: vi.fn(async ({ where, data }: any) => {
          const req = borrowRequests.find((r) => r.id === where.id);
          Object.assign(req, data);
          return {
            ...req,
            user: users.find((u) => u.id === req.userId),
            book: books.find((b) => b.id === req.bookId),
          };
        }),
      },
      review: {
        findMany: vi.fn(async ({ where }: any) => {
          return reviews
            .filter((r) => r.bookId === where.bookId)
            .map((r) => ({ ...r, user: users.find((u) => u.id === r.userId) }));
        }),
        upsert: vi.fn(async ({ where, create, update }: any) => {
          const { bookId, userId } = where.bookId_userId;
          let existing = reviews.find(
            (r) => r.bookId === bookId && r.userId === userId,
          );
          if (existing) {
            Object.assign(existing, update);
          } else {
            existing = {
              id: reviews.length + 1,
              createdAt: new Date(),
              ...create,
            };
            reviews.push(existing);
          }
          return {
            ...existing,
            user: users.find((u) => u.id === existing.userId),
          };
        }),
      },
    };

    return mockPrisma;
  };

  beforeEach(async () => {
    const mockPrisma = createInMemoryPrisma();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();

    jwtService = moduleFixture.get(JwtService);
    librarianToken = jwtService.sign({
      sub: 1,
      email: 'librarian@library.test',
      role: Role.LIBRARIAN,
    });
    patronToken = jwtService.sign({
      sub: 2,
      email: 'patron@library.test',
      role: Role.PATRON,
    });
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /books returns catalog list', async () => {
    const res = await request(app.getHttpServer()).get('/books').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Dune');
  });

  it('POST /books rejects unauthenticated (401) and patron role (403), allows librarian (201)', async () => {
    const newBook = {
      title: 'Foundation',
      author: 'Isaac Asimov',
      isbn: '9780553293357',
      genreId: 1,
      totalCopies: 4,
    };

    await request(app.getHttpServer()).post('/books').send(newBook).expect(401);

    await request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${patronToken}`)
      .send(newBook)
      .expect(403);

    await request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ title: 'Incomplete Book' })
      .expect(400);

    const created = await request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send(newBook)
      .expect(201);

    expect(created.body.title).toBe('Foundation');
  });

  it('POST /bookings creates reservation and returns 409 Conflict on overlapping slots', async () => {
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: 1,
        date: '2026-12-25',
        startTime: '10:00',
        endTime: '12:00',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: 1,
        date: '2026-12-25',
        startTime: '11:00',
        endTime: '13:00',
      })
      .expect(409);

    await request(app.getHttpServer())
      .get('/admin/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(403);

    const adminRes = await request(app.getHttpServer())
      .get('/admin/bookings')
      .set('Authorization', `Bearer ${librarianToken}`)
      .expect(200);

    expect(adminRes.body).toHaveLength(1);
    expect(adminRes.body[0].status).toBe(BookingStatus.CONFIRMED);
  });

  it('Borrow lifecycle computes overdue fine authoritatively on librarian return', async () => {
    const reqRes = await request(app.getHttpServer())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ bookId: 1 })
      .expect(201);

    const reqId = reqRes.body.id;
    expect(reqRes.body.status).toBe(BorrowStatus.REQUESTED);
    expect(reqRes.body.bookTitle).toBe('Dune');

    await request(app.getHttpServer())
      .patch(`/borrow-requests/${reqId}`)
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ status: BorrowStatus.APPROVED })
      .expect(403);

    await request(app.getHttpServer())
      .patch(`/admin/borrow-requests/${reqId}`)
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ status: BorrowStatus.APPROVED })
      .expect(403);

    const pastDue = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    await request(app.getHttpServer())
      .patch(`/admin/borrow-requests/${reqId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: BorrowStatus.BORROWED, dueDate: pastDue })
      .expect(200);

    // Even if a malicious payload tries sending fineAmount: 0, ValidationPipe strips it
    const returned = await request(app.getHttpServer())
      .patch(`/borrow-requests/${reqId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: BorrowStatus.RETURNED, fineAmount: 0 })
      .expect(200);

    expect(returned.body.status).toBe(BorrowStatus.RETURNED);
    expect(returned.body.fineAmount).toBeGreaterThanOrEqual(30);
  });

  it('POST /books/:id/reviews validates star rating and saves patron review', async () => {
    await request(app.getHttpServer())
      .post('/books/1/reviews')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ rating: 6, comment: 'Too high rating' })
      .expect(400);

    const revRes = await request(app.getHttpServer())
      .post('/books/1/reviews')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ rating: 5, comment: 'Essential sci-fi classic!' })
      .expect(201);

    expect(revRes.body.rating).toBe(5);
  });
});
