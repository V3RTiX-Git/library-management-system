import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { BooksModule } from './books/books.module';
import { GenresModule } from './genres/genres.module';
import { AuthModule } from './auth/auth.module';
import { BorrowRequestsModule } from "./borrow-requests/borrow-requests.module";
import { BookingsModule } from "./bookings/bookings.module";
import { SpacesModule } from "./spaces/spaces.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    BooksModule,
    GenresModule,
    AuthModule,
    BorrowRequestsModule,
    BookingsModule,
    SpacesModule,
  ],
})
export class AppModule {}