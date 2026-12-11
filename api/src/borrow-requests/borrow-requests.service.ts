
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  BorrowStatus,
  Prisma,
} from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { calculateFine } from "./fine-calculator";

@Injectable()
export class BorrowRequestsService {
  private readonly fineRatePerDay = 5;
  private readonly borrowingPeriodDays = 14;

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException("Book not found.");
    }

    if (book.availableCopies <= 0) {
      throw new BadRequestException(
        "This book currently has no available copies.",
      );
    }

    const existingRequest =
      await this.prisma.borrowRequest.findFirst({
        where: {
          userId,
          bookId: dto.bookId,
          status: {
            in: [
              BorrowStatus.PENDING,
              BorrowStatus.APPROVED,
              BorrowStatus.BORROWED,
            ],
          },
        },
      });

    if (existingRequest) {
      throw new BadRequestException(
        "You already have an active borrowing request for this book.",
      );
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        status: BorrowStatus.PENDING,
      },
      include: {
        book: true,
      },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        requestedAt: "desc",
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: true,
      },
      orderBy: {
        requestedAt: "desc",
      },
    });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });

    if (!request) {
      throw new NotFoundException("Borrowing request not found.");
    }

    if (request.status === status) {
      throw new BadRequestException(
        `Request is already ${status.toLowerCase()}.`,
      );
    }

    if (status === BorrowStatus.APPROVED) {
      if (request.status !== BorrowStatus.PENDING) {
        throw new BadRequestException(
          "Only pending requests can be approved.",
        );
      }

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + this.borrowingPeriodDays);

      return this.prisma.$transaction(async (tx) => {
        const stockUpdate = await tx.book.updateMany({
          where: {
            id: request.bookId,
            availableCopies: { gt: 0 },
          },
          data: {
            availableCopies: { decrement: 1 },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new BadRequestException(
            "No available copies remain for this book.",
          );
        }

        return tx.borrowRequest.update({
          where: { id },
          data: {
            status: BorrowStatus.APPROVED,
            dueDate,
          },
          include: { book: true },
        });
      });
    }

    if (status === BorrowStatus.REJECTED) {
      if (request.status !== BorrowStatus.PENDING) {
        throw new BadRequestException(
          "Only pending requests can be rejected.",
        );
      }

      return this.prisma.borrowRequest.update({
        where: { id },
        data: { status: BorrowStatus.REJECTED },
        include: { book: true },
      });
    }

    if (status === BorrowStatus.BORROWED) {
      if (request.status !== BorrowStatus.APPROVED) {
        throw new BadRequestException(
          "Only approved requests can be marked as borrowed.",
        );
      }

      return this.prisma.borrowRequest.update({
        where: { id },
        data: { status: BorrowStatus.BORROWED },
        include: { book: true },
      });
    }

    if (status === BorrowStatus.RETURNED) {
      if (request.status !== BorrowStatus.BORROWED) {
        throw new BadRequestException(
          "Only borrowed books can be marked as returned.",
        );
      }

      if (!request.dueDate) {
        throw new BadRequestException(
          "This borrowing request has no due date.",
        );
      }

      const returnedAt = new Date();
      const fineAmount = calculateFine(
        request.dueDate,
        returnedAt,
        this.fineRatePerDay,
      );

      return this.prisma.$transaction(async (tx) => {
        const updatedRequest = await tx.borrowRequest.update({
          where: { id },
          data: {
            status: BorrowStatus.RETURNED,
            returnedAt,
            fineAmount,
          },
          include: { book: true },
        });

        await tx.book.update({
          where: { id: request.bookId },
          data: {
            availableCopies: { increment: 1 },
          },
        });

        return updatedRequest;
      });
    }

    throw new BadRequestException(
      "This status transition is not supported.",
    );
  }
}
