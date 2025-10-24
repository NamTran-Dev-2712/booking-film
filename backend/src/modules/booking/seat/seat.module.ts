import { Module } from '@nestjs/common';
import { SeatService } from './seat.service';
import { SeatController } from './seat.controller';
import { PrismaService } from 'src/common/services/database';

@Module({
  controllers: [SeatController],
  providers: [SeatService, PrismaService],
  exports: [SeatService],
})
export class SeatModule {}
