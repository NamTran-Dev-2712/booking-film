import { forwardRef, Module } from '@nestjs/common';
import { SnackCinemaService } from './snack_cinema.service';
import { CinemaModule } from 'src/modules/booking/cinema/cinema.module';
import { SnackModule } from '../snack/snack.module';
import { PrismaService } from 'src/common/services/database';

@Module({
  imports: [CinemaModule, forwardRef(() => SnackModule)],
  providers: [SnackCinemaService, PrismaService],
  exports: [SnackCinemaService],
})
export class SnackCinemaModule {}
