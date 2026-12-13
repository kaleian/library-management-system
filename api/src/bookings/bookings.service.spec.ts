import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { BookingStatus, Role } from '@prisma/client';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  let service: BookingsService;
  let mockPrisma: any;

  beforeEach(async () => {
    mockPrisma = {
      space: {
        findUnique: vi.fn(),
      },
      booking: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  describe('create', () => {
    const validDto = {
      spaceId: 1,
      date: '2026-12-20',
      startTime: '10:00',
      endTime: '12:00',
      purpose: 'Team study',
    };

    it('throws BadRequestException if endTime is not after startTime', async () => {
      await expect(
        service.create(1, { ...validDto, startTime: '14:00', endTime: '12:00' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException when the space does not exist', async () => {
      mockPrisma.space.findUnique.mockResolvedValue(null);
      await expect(service.create(1, validDto)).rejects.toThrow(NotFoundException);
    });

    it('throws ConflictException when an overlapping CONFIRMED booking exists', async () => {
      mockPrisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Quiet Room A' });
      mockPrisma.booking.findFirst.mockResolvedValue({
        id: 99,
        spaceId: 1,
        date: '2026-12-20',
        startTime: '11:00',
        endTime: '13:00',
        status: BookingStatus.CONFIRMED,
      });

      await expect(service.create(1, validDto)).rejects.toThrow(ConflictException);
      expect(mockPrisma.booking.findFirst).toHaveBeenCalledWith({
        where: {
          spaceId: 1,
          date: '2026-12-20',
          status: BookingStatus.CONFIRMED,
          startTime: { lt: '12:00' },
          endTime: { gt: '10:00' },
        },
      });
    });

    it('creates a confirmed booking when there is no time overlap', async () => {
      mockPrisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Quiet Room A' });
      mockPrisma.booking.findFirst.mockResolvedValue(null);
      mockPrisma.booking.create.mockResolvedValue({
        id: 1,
        userId: 5,
        ...validDto,
        status: BookingStatus.CONFIRMED,
      });

      const booking = await service.create(5, validDto);
      expect(booking.status).toBe(BookingStatus.CONFIRMED);
      expect(mockPrisma.booking.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('cancel', () => {
    it('prevents a patron from cancelling another user’s booking', async () => {
      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 12,
        userId: 99,
        status: BookingStatus.CONFIRMED,
      });

      await expect(
        service.cancel(12, { id: 5, role: Role.PATRON }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('allows a librarian to cancel any confirmed booking', async () => {
      mockPrisma.booking.findUnique.mockResolvedValue({
        id: 12,
        userId: 99,
        status: BookingStatus.CONFIRMED,
      });
      mockPrisma.booking.update.mockResolvedValue({
        id: 12,
        status: BookingStatus.CANCELLED,
      });

      const updated = await service.cancel(12, { id: 1, role: Role.LIBRARIAN });
      expect(updated.status).toBe(BookingStatus.CANCELLED);
    });
  });
});
