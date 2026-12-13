import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BorrowStatus, Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { BookingsService } from '../bookings/bookings.service.js';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service.js';
import { UpdateBorrowStatusDto } from '../borrow-requests/dto/update-borrow-status.dto.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.LIBRARIAN)
@Controller('admin')
export class AdminController {
  constructor(
    @Inject(BorrowRequestsService)
    private readonly borrowRequestsService: BorrowRequestsService,
    @Inject(BookingsService)
    private readonly bookingsService: BookingsService,
  ) {}

  @Get('borrow-requests')
  listBorrowRequests(@Query('status') status?: BorrowStatus) {
    return this.borrowRequestsService.findAll(status);
  }

  @Patch('borrow-requests/:id')
  updateBorrowRequestStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }

  @Get('bookings')
  listBookings(
    @Query('date') date?: string,
    @Query('spaceId') spaceId?: string,
  ) {
    const parsedSpaceId = spaceId ? parseInt(spaceId, 10) : undefined;
    return this.bookingsService.findAll(
      date,
      parsedSpaceId && !Number.isNaN(parsedSpaceId) ? parsedSpaceId : undefined,
    );
  }

  @Patch('bookings/:id/cancel')
  cancelBooking(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: { id: number; role: Role },
  ) {
    return this.bookingsService.cancel(id, user);
  }
}
