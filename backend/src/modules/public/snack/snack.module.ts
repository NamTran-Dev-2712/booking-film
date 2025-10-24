import { forwardRef, Module } from '@nestjs/common';
import { SnackService } from './snack.service';
import { SnackController } from './snack.controller';
import { PrismaService } from 'src/common/services/database';
import { UploadModule } from 'src/upload/upload.module';
import { SnackCinemaModule } from '../snack_cinema/snack_cinema.module';
import { CinemaModule } from 'src/modules/booking/cinema/cinema.module';

@Module({
  imports: [UploadModule, forwardRef(() => SnackCinemaModule), CinemaModule],
  controllers: [SnackController],
  providers: [SnackService, PrismaService],
  exports: [SnackService],
})
export class SnackModule {}
