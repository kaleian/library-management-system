import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';

@Injectable()
export class ReviewsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async findByBook(bookId: number) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new NotFoundException(`Book with ID ${bookId} not found.`);
    }

    return this.prisma.review.findMany({
      where: { bookId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true } },
      },
    });
  }

  async upsert(bookId: number, userId: number, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new NotFoundException(`Book with ID ${bookId} not found.`);
    }

    return this.prisma.review.upsert({
      where: {
        bookId_userId: { bookId, userId },
      },
      update: {
        rating: dto.rating,
        comment: dto.comment?.trim() || null,
      },
      create: {
        bookId,
        userId,
        rating: dto.rating,
        comment: dto.comment?.trim() || null,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });
  }

  async remove(
    bookId: number,
    reviewId: number,
    actor: { id: number; role: Role },
  ) {
    const review = await this.prisma.review.findFirst({
      where: { id: reviewId, bookId },
    });

    if (!review) {
      throw new NotFoundException(
        `Review #${reviewId} for book #${bookId} not found.`,
      );
    }

    if (review.userId !== actor.id && actor.role !== Role.LIBRARIAN) {
      throw new ForbiddenException('You can only delete your own reviews.');
    }

    return this.prisma.review.delete({
      where: { id: reviewId },
    });
  }
}
