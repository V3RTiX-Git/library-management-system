
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { BookingStatus } from "@prisma/client";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException(
        "End time must be later than start time.",
      );
    }

    const date = new Date(`${dto.date.slice(0, 10)}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException("Invalid booking date.");
    }

    const startTime = new Date(
      `${dto.date.slice(0, 10)}T${dto.startTime}:00.000Z`,
    );

    const endTime = new Date(
      `${dto.date.slice(0, 10)}T${dto.endTime}:00.000Z`,
    );

    if (
      Number.isNaN(startTime.getTime()) ||
      Number.isNaN(endTime.getTime())
    ) {
      throw new BadRequestException("Invalid booking time.");
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException("Library space not found.");
    }

    const existingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date,
        status: {
          in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (existingBooking) {
      throw new ConflictException(
        "This space is already booked for the selected time.",
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date,
        startTime,
        endTime,
        status: BookingStatus.PENDING,
      },
      include: {
        space: true,
      },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });
  }
}
