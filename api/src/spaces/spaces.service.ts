import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SpacesService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.space.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const space = await this.prisma.space.findUnique({
      where: { id },
    });

    if (!space) {
      throw new NotFoundException(`Space with ID ${id} not found.`);
    }

    return space;
  }

  async getAvailability(spaceId: number, date: string) {
    await this.findOne(spaceId);
    return this.prisma.booking.findMany({
      where: {
        spaceId,
        date,
        status: BookingStatus.CONFIRMED,
      },
      orderBy: { startTime: 'asc' },
      select: {
        id: true,
        spaceId: true,
        date: true,
        startTime: true,
        endTime: true,
        status: true,
      },
    });
  }
}
