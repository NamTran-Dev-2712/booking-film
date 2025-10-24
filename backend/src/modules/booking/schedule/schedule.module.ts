import { Module } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { ScheduleController } from './schedule.controller';
import { PrismaService } from 'src/common/services/database';
import { CinemaModule } from '../cinema/cinema.module';
import { SeatModule } from '../seat/seat.module';
import { TheaterModule } from '../theater/theater.module';
import { MovieModule } from 'src/modules/content/movie/movie.module';

@Module({
  imports: [CinemaModule, SeatModule, TheaterModule, MovieModule],
  controllers: [ScheduleController],
  providers: [ScheduleService, PrismaService],
})
export class ScheduleModule {}
