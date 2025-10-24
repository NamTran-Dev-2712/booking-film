import { Module } from '@nestjs/common';
import { MovieService } from './movie.service';
import { MovieController } from './movie.controller';
import { PrismaService } from 'src/common/services/database';
import { UploadModule } from 'src/upload/upload.module';
import { MovieCategoryModule } from '../movie_category/movie_category.module';
import { MovieParticipantModule } from '../movie_participant/movie_participant.module';

@Module({
  imports: [UploadModule, MovieCategoryModule, MovieParticipantModule],
  controllers: [MovieController],
  providers: [MovieService, PrismaService],
  exports: [MovieService],
})
export class MovieModule {}
