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

    const dateString = dto.date.slice(0, 10);
    const date = new Date(`${dateString}T00:00:00.000Z`);

    const startTime = new Date(
      `${dateString}T${dto.startTime}:00.000Z`,
    );

    const endTime = new Date(
      `${dateString}T${dto.endTime}:00.000Z`,
    );

    if (
      Number.isNaN(date.getTime()) ||
      Number.isNaN(startTime.getTime()) ||
      Number.isNaN(endTime.getTime())
    ) {
      throw new BadRequestException("Invalid booking date or time.");
    }

    if (dateString < new Date().toISOString().slice(0, 10)) {
      throw new BadRequestException(
        "Bookings cannot be made for past dates.",
      );
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException("Library space not found.");
    }

    const conflict = await this.prisma.booking.findFirst({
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

    if (conflict) {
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
      include: { space: true },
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

  async updateStatus(id: number, status: BookingStatus) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException("Booking not found.");
    }

    const allowedStatuses: BookingStatus[] = [
  BookingStatus.CONFIRMED,
  BookingStatus.CANCELLED,
];

const allowed =
  booking.status === BookingStatus.PENDING &&
  allowedStatuses.includes(status);

    const cancelConfirmed =
      booking.status === BookingStatus.CONFIRMED &&
      status === BookingStatus.CANCELLED;

    if (!allowed && !cancelConfirmed) {
      throw new BadRequestException(
        `Cannot change booking from ${booking.status} to ${status}.`,
      );
    }

    if (status === BookingStatus.CONFIRMED) {
      const conflict = await this.prisma.booking.findFirst({
        where: {
          id: { not: id },
          spaceId: booking.spaceId,
          date: booking.date,
          status: BookingStatus.CONFIRMED,
          startTime: { lt: booking.endTime },
          endTime: { gt: booking.startTime },
        },
      });

      if (conflict) {
        throw new ConflictException(
          "Another confirmed booking overlaps this time.",
        );
      }
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: true,
      },
    });
  }
}