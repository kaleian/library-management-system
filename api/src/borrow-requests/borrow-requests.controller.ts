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
import { BorrowStatus, Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowStatusDto } from './dto/update-borrow-status.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('borrow-requests')
export class BorrowRequestsController {
  constructor(
    @Inject(BorrowRequestsService)
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post()
  create(
    @CurrentUser('id') userId: number,
    @Body() createBorrowRequestDto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(userId, createBorrowRequestDto);
  }

  @Get()
  findAll(
    @CurrentUser() user: { id: number; role: Role },
    @Query('status') status?: BorrowStatus,
  ) {
    if (user.role === Role.LIBRARIAN) {
      return this.borrowRequestsService.findAll(status);
    }
    return this.borrowRequestsService.findByUser(user.id);
  }

  @Get('my')
  findMine(@CurrentUser('id') userId: number) {
    return this.borrowRequestsService.findByUser(userId);
  }

  @Patch(':id/cancel')
  cancelOwn(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.borrowRequestsService.cancelOwn(id, userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @Patch(':id')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBorrowStatusDto: UpdateBorrowStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, updateBorrowStatusDto);
  }
}
