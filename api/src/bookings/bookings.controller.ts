import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Controller('bookings')
export class BookingsController {
  constructor(
    @Inject(BookingsService) private readonly bookingsService: BookingsService,
  ) {}

  // Public calendar slots (no user PII exposed) for weekly space calendar view
  @Get('calendar')
  getCalendar(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('spaceId') spaceId?: string,
  ) {
    const today = new Date();
    const weekAhead = new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000);
    const start = startDate || today.toISOString().split('T')[0];
    const end = endDate || weekAhead.toISOString().split('T')[0];
    const parsedSpaceId = spaceId ? parseInt(spaceId, 10) : undefined;
    return this.bookingsService.findCalendar(
      start,
      end,
      parsedSpaceId && !Number.isNaN(parsedSpaceId) ? parsedSpaceId : undefined,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @CurrentUser('id') userId: number,
    @Body() createBookingDto: CreateBookingDto,
  ) {
    return this.bookingsService.create(userId, createBookingDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(
    @CurrentUser() user: { id: number; role: Role },
    @Query('date') date?: string,
    @Query('spaceId') spaceId?: string,
  ) {
    if (user.role === Role.LIBRARIAN) {
      const parsedSpaceId = spaceId ? parseInt(spaceId, 10) : undefined;
      return this.bookingsService.findAll(
        date,
        parsedSpaceId && !Number.isNaN(parsedSpaceId) ? parsedSpaceId : undefined,
      );
    }
    return this.bookingsService.findByUser(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  findMine(@CurrentUser('id') userId: number) {
    return this.bookingsService.findByUser(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/cancel')
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number; role: Role },
  ) {
    return this.bookingsService.cancel(id, user);
  }
}
