import { Module } from '@nestjs/common';
import { TheaterService } from './theater.service';
import { TheaterController } from './theater.controller';
import { PrismaService } from 'src/common/services/database';
import { CinemaModule } from '../cinema/cinema.module';
import { SeatModule } from '../seat/seat.module';

@Module({
  imports: [CinemaModule, SeatModule],
  controllers: [TheaterController],
  providers: [TheaterService, PrismaService],
  exports: [TheaterService],
})
export class TheaterModule {}
