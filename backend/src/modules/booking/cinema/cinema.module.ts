import { Module } from '@nestjs/common';
import { CinemaService } from './cinema.service';
import { CinemaController } from './cinema.controller';
import { PrismaService } from 'src/common/services/database';
import { UploadModule } from 'src/upload/upload.module';
import { MovieModule } from 'src/modules/content/movie/movie.module';

@Module({
  imports: [UploadModule, MovieModule],
  controllers: [CinemaController],
  providers: [CinemaService, PrismaService],
  exports: [CinemaService],
})
export class CinemaModule {}
