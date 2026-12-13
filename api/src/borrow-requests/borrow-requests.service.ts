import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowStatusDto } from './dto/update-borrow-status.dto.js';
import { calculateFine } from './fine-calculator.js';

const DEFAULT_LOAN_DAYS = 14;

@Injectable()
export class BorrowRequestsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const rawIds = dto.bookIds?.length
      ? dto.bookIds
      : dto.bookId !== undefined
        ? [dto.bookId]
        : [];

    if (rawIds.length === 0) {
      throw new BadRequestException(
        'Provide either bookId or a non-empty bookIds array.',
      );
    }

    const uniqueIds = [...new Set(rawIds)];

    const books = await this.prisma.book.findMany({
      where: { id: { in: uniqueIds } },
    });

    if (books.length !== uniqueIds.length) {
      const foundIds = new Set(books.map((b) => b.id));
      const missingIds = uniqueIds.filter((id) => !foundIds.has(id));
      throw new NotFoundException(
        `Book(s) with ID [${missingIds.join(', ')}] not found.`,
      );
    }

    for (const book of books) {
      if (book.availableCopies <= 0) {
        throw new ConflictException(
          `No available copies remaining for "${book.title}".`,
        );
      }
    }

    const bookMap = new Map(books.map((b) => [b.id, b]));

    const created = await this.prisma.$transaction(
      uniqueIds.map((id) => {
        const book = bookMap.get(id)!;
        return this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId: book.id,
            bookTitle: book.title,
            bookAuthor: book.author,
            status: BorrowStatus.REQUESTED,
          },
          include: {
            book: {
              select: {
                id: true,
                title: true,
                author: true,
                isbn: true,
                availableCopies: true,
                totalCopies: true,
              },
            },
          },
        });
      }),
    );

    return dto.bookIds ? created : created[0];
  }

  async findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { requestDate: 'desc' },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            availableCopies: true,
            totalCopies: true,
          },
        },
      },
    });
  }

  async findByUser(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            availableCopies: true,
            totalCopies: true,
          },
        },
      },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.borrowRequest.findUnique({
        where: { id },
        include: { book: true },
      });

      if (!existing) {
        throw new NotFoundException(`Borrow request #${id} not found.`);
      }

      if (
        existing.status === BorrowStatus.RETURNED ||
        existing.status === BorrowStatus.CANCELLED
      ) {
        throw new ConflictException(
          `Borrow request #${id} is already ${existing.status.toLowerCase()} and cannot be modified.`,
        );
      }

      const now = new Date();
      const nextStatus = dto.status;
      let dueDate = existing.dueDate;
      let returnDate = existing.returnDate;
      let fineAmount = existing.fineAmount;

      if (dto.dueDate && nextStatus !== BorrowStatus.RETURNED) {
        dueDate = new Date(dto.dueDate);
      } else if (
        (nextStatus === BorrowStatus.APPROVED ||
          nextStatus === BorrowStatus.BORROWED) &&
        !dueDate
      ) {
        dueDate = new Date(
          now.getTime() + DEFAULT_LOAN_DAYS * 24 * 60 * 60 * 1000,
        );
      }

      const wasCheckedOut =
        existing.status === BorrowStatus.BORROWED ||
        existing.status === BorrowStatus.OVERDUE;

      if (nextStatus === BorrowStatus.BORROWED && !wasCheckedOut) {
        if (existing.book.availableCopies <= 0) {
          throw new ConflictException(
            `No available copies left for "${existing.bookTitle}".`,
          );
        }
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }

      if (nextStatus === BorrowStatus.RETURNED) {
        returnDate = now;
        fineAmount = dueDate ? calculateFine(dueDate, returnDate) : 0;

        if (
          wasCheckedOut &&
          existing.book.availableCopies < existing.book.totalCopies
        ) {
          await tx.book.update({
            where: { id: existing.bookId },
            data: { availableCopies: { increment: 1 } },
          });
        }
      } else if (nextStatus === BorrowStatus.OVERDUE && dueDate) {
        fineAmount = calculateFine(dueDate, now);
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: nextStatus,
          dueDate,
          returnDate,
          fineAmount,
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
          book: {
            select: {
              id: true,
              title: true,
              author: true,
              isbn: true,
              availableCopies: true,
              totalCopies: true,
            },
          },
        },
      });
    });
  }

  async cancelOwn(id: number, userId: number) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request #${id} not found.`);
    }

    if (existing.userId !== userId) {
      throw new ForbiddenException(
        'You can only cancel your own borrow requests.',
      );
    }

    if (existing.status !== BorrowStatus.REQUESTED) {
      throw new ConflictException(
        'Only pending REQUESTED borrow requests can be cancelled by patrons.',
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: { status: BorrowStatus.CANCELLED },
    });
  }
}
