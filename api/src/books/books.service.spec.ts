import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { BooksService } from './books.service.js';

describe('BooksService', () => {
  let service: BooksService;
  let mockPrisma: any;

  beforeEach(async () => {
    mockPrisma = {
      book: {
        findMany: vi.fn(),
        count: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  it('builds search and genreId filters with skip/take pagination in findAll()', async () => {
    mockPrisma.book.findMany.mockResolvedValue([{ id: 1, title: 'Dune' }]);
    mockPrisma.book.count.mockResolvedValue(1);

    const res = await service.findAll({
      genreId: 2,
      search: 'dune',
      page: 2,
      limit: 5,
    });

    expect(mockPrisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          genreId: 2,
          OR: [
            { title: { contains: 'dune', mode: 'insensitive' } },
            { author: { contains: 'dune', mode: 'insensitive' } },
          ],
        },
        skip: 5,
        take: 5,
      }),
    );
    expect(res.meta).toEqual({
      total: 1,
      page: 2,
      limit: 5,
      totalPages: 1,
    });
  });

  it('throws NotFoundException in findOne() when book does not exist', async () => {
    mockPrisma.book.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('throws ConflictException when creating a book with a duplicate ISBN', async () => {
    const p2002Error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed',
      { code: 'P2002', clientVersion: '6.19.3' },
    );
    mockPrisma.book.create.mockRejectedValue(p2002Error);

    await expect(
      service.create({
        title: 'Dune',
        author: 'Frank Herbert',
        isbn: '9780441013593',
        genreId: 1,
      }),
    ).rejects.toThrow(ConflictException);
  });
});
