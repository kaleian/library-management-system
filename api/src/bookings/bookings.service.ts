import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException('End time must be after start time.');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException(`Space with ID ${dto.spaceId} not found.`);
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: dto.date,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: dto.endTime },
        endTime: { gt: dto.startTime },
      },
    });

    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: dto.date,
        startTime: dto.startTime,
        endTime: dto.endTime,
        purpose: dto.purpose?.trim() || null,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async findAll(date?: string, spaceId?: number) {
    return this.prisma.booking.findMany({
      where: {
        ...(date ? { date } : {}),
        ...(spaceId ? { spaceId } : {}),
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async findByUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
      include: {
        space: true,
      },
    });
  }

  async findCalendar(startDate: string, endDate: string, spaceId?: number) {
    return this.prisma.booking.findMany({
      where: {
        date: { gte: startDate, lte: endDate },
        status: BookingStatus.CONFIRMED,
        ...(spaceId ? { spaceId } : {}),
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      select: {
        id: true,
        spaceId: true,
        date: true,
        startTime: true,
        endTime: true,
        status: true,
        space: {
          select: { id: true, name: true, capacity: true, location: true },
        },
      },
    });
  }

  async cancel(id: number, actor: { id: number; role: Role }) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException(`Booking #${id} not found.`);
    }

    if (booking.userId !== actor.id && actor.role !== Role.LIBRARIAN) {
      throw new ForbiddenException('You can only cancel your own bookings.');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException('This booking is already cancelled.');
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }
}
