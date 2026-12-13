import { IsDateString, IsEnum, IsOptional } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowStatusDto {
  @IsEnum(BorrowStatus, {
    message:
      'Status must be one of REQUESTED, APPROVED, BORROWED, RETURNED, OVERDUE, CANCELLED',
  })
  status: BorrowStatus;

  @IsOptional()
  @IsDateString({}, { message: 'dueDate must be a valid ISO-8601 date string' })
  dueDate?: string;
}
