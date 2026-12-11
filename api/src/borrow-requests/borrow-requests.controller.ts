
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request } from "express";
import { BorrowStatus, Role } from "@prisma/client";
import { BorrowRequestsService } from "./borrow-requests.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowStatusDto } from "./dto/update-borrow-status.dto";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";

interface AuthenticatedRequest extends Request {
  user: {
    userId: number | string;
    email: string;
    role: Role;
  };
}

@Controller("borrow-requests")
@UseGuards(AuthGuard("jwt"))
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(
      Number(req.user.userId),
      dto,
    );
  }

  @Get("mine")
  findMine(@Req() req: AuthenticatedRequest) {
    return this.borrowRequestsService.findMine(
      Number(req.user.userId),
    );
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch(":id/status")
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(
      id,
      dto.status as BorrowStatus,
    );
  }
}
