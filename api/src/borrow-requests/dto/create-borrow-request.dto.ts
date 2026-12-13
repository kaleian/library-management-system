import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  IsPositive,
} from 'class-validator';

export class CreateBorrowRequestDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  bookId?: number;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @IsPositive({ each: true })
  bookIds?: number[];
}
