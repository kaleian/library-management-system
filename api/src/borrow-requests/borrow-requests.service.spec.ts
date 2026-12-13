import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { BorrowStatus } from '@prisma/client';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { BorrowRequestsService } from './borrow-requests.service.js';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;
  let mockPrisma: any;

  beforeEach(async () => {
    mockPrisma = {
      book: {
        findMany: vi.fn(),
        update: vi.fn(),
      },
      borrowRequest: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      $transaction: vi.fn(async (arg: any) => {
        if (typeof arg === 'function') {
          return arg(mockPrisma);
        }
        return Promise.all(arg);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(BorrowRequestsService);
  });

  describe('create', () => {
    it('throws BadRequestException when neither bookId nor bookIds is provided', async () => {
      await expect(service.create(1, {})).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException when the requested book does not exist', async () => {
      mockPrisma.book.findMany.mockResolvedValue([]);
      await expect(service.create(1, { bookId: 999 })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws ConflictException when no available copies remain', async () => {
      mockPrisma.book.findMany.mockResolvedValue([
        { id: 1, title: 'Dune', author: 'Frank Herbert', availableCopies: 0 },
      ]);
      await expect(service.create(1, { bookId: 1 })).rejects.toThrow(
        ConflictException,
      );
    });

    it('snapshots bookTitle and bookAuthor onto the created request', async () => {
      mockPrisma.book.findMany.mockResolvedValue([
        { id: 1, title: 'Dune', author: 'Frank Herbert', availableCopies: 3 },
      ]);
      mockPrisma.borrowRequest.create.mockResolvedValue({
        id: 10,
        userId: 2,
        bookId: 1,
        bookTitle: 'Dune',
        bookAuthor: 'Frank Herbert',
        status: BorrowStatus.REQUESTED,
      });

      const result = await service.create(2, { bookId: 1 });
      expect(mockPrisma.borrowRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 2,
            bookId: 1,
            bookTitle: 'Dune',
            bookAuthor: 'Frank Herbert',
            status: BorrowStatus.REQUESTED,
          }),
        }),
      );
      expect(result).toHaveProperty('bookTitle', 'Dune');
    });
  });

  describe('updateStatus', () => {
    it('decrements availableCopies and assigns dueDate when marked BORROWED', async () => {
      mockPrisma.borrowRequest.findUnique.mockResolvedValue({
        id: 10,
        bookId: 1,
        bookTitle: 'Dune',
        status: BorrowStatus.APPROVED,
        dueDate: null,
        returnDate: null,
        fineAmount: 0,
        book: { id: 1, availableCopies: 3, totalCopies: 3 },
      });
      mockPrisma.book.update.mockResolvedValue({});
      mockPrisma.borrowRequest.update.mockImplementation(({ data }: any) => ({
        id: 10,
        ...data,
      }));

      const updated = await service.updateStatus(10, {
        status: BorrowStatus.BORROWED,
      });

      expect(mockPrisma.book.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { availableCopies: { decrement: 1 } },
      });
      expect(updated.status).toBe(BorrowStatus.BORROWED);
      expect(updated.dueDate).toBeInstanceOf(Date);
    });

    it('computes overdue fine authoritatively and restores copy when RETURNED late', async () => {
      const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
      mockPrisma.borrowRequest.findUnique.mockResolvedValue({
        id: 10,
        bookId: 1,
        bookTitle: 'Dune',
        status: BorrowStatus.BORROWED,
        dueDate: fiveDaysAgo,
        returnDate: null,
        fineAmount: 0,
        book: { id: 1, availableCopies: 2, totalCopies: 3 },
      });
      mockPrisma.book.update.mockResolvedValue({});
      mockPrisma.borrowRequest.update.mockImplementation(({ data }: any) => ({
        id: 10,
        ...data,
      }));

      const updated = await service.updateStatus(10, {
        status: BorrowStatus.RETURNED,
      });

      expect(updated.status).toBe(BorrowStatus.RETURNED);
      expect(updated.returnDate).toBeInstanceOf(Date);
      expect(updated.fineAmount).toBeGreaterThanOrEqual(50);
      expect(mockPrisma.book.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { availableCopies: { increment: 1 } },
      });
    });

    it('rejects updates to already returned requests', async () => {
      mockPrisma.borrowRequest.findUnique.mockResolvedValue({
        id: 10,
        status: BorrowStatus.RETURNED,
        book: { id: 1 },
      });

      await expect(
        service.updateStatus(10, { status: BorrowStatus.CANCELLED }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('cancelOwn', () => {
    it('forbids cancelling another user’s request', async () => {
      mockPrisma.borrowRequest.findUnique.mockResolvedValue({
        id: 5,
        userId: 99,
        status: BorrowStatus.REQUESTED,
      });

      await expect(service.cancelOwn(5, 2)).rejects.toThrow(ForbiddenException);
    });
  });
});
