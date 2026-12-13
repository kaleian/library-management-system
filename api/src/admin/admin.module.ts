import { Module } from '@nestjs/common';
import { BookingsModule } from '../bookings/bookings.module.js';
import { BorrowRequestsModule } from '../borrow-requests/borrow-requests.module.js';
import { AdminController } from './admin.controller.js';

@Module({
  imports: [BorrowRequestsModule, BookingsModule],
  controllers: [AdminController],
})
export class AdminModule {}
