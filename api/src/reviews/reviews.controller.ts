import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { ReviewsService } from './reviews.service.js';

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(
    @Inject(ReviewsService) private readonly reviewsService: ReviewsService,
  ) {}

  @Get()
  findByBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.findByBook(bookId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  upsert(
    @Param('bookId', ParseIntPipe) bookId: number,
    @CurrentUser('id') userId: number,
    @Body() createReviewDto: CreateReviewDto,
  ) {
    return this.reviewsService.upsert(bookId, userId, createReviewDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':reviewId')
  remove(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @CurrentUser() user: { id: number; role: Role },
  ) {
    return this.reviewsService.remove(bookId, reviewId, user);
  }
}
