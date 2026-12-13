import { IsEnum } from 'class-validator';
import { BookingStatus } from '@prisma/client';

export class UpdateBookingStatusDto {
  @IsEnum(BookingStatus, {
    message: 'Status must be CONFIRMED or CANCELLED',
  })
  status: BookingStatus;
}
