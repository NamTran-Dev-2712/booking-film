import { Module } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { TransactionController } from './transaction.controller';
import { PrismaService } from 'src/common/services/database';
import { MovieModule } from 'src/modules/content/movie/movie.module';
import { SeatModule } from 'src/modules/booking/seat/seat.module';
import { CinemaModule } from 'src/modules/booking/cinema/cinema.module';

@Module({
  imports: [MovieModule, SeatModule, CinemaModule],
  controllers: [TransactionController],
  providers: [TransactionService, PrismaService],
  exports: [TransactionService],
})
export class TransactionModule {}
