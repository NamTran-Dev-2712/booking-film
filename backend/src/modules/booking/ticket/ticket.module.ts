import { Module } from '@nestjs/common';
import { TicketService } from './ticket.service';
import { TicketController } from './ticket.controller';
import { PrismaService } from 'src/common/services/database';
import { CinemaModule } from '../cinema/cinema.module';

@Module({
  imports: [CinemaModule],
  controllers: [TicketController],
  providers: [TicketService, PrismaService],
})
export class TicketModule {}
