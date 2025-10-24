import { Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { PrismaService } from 'src/common/services/database';
import { CinemaModule } from 'src/modules/booking/cinema/cinema.module';
import { MovieModule } from 'src/modules/content/movie/movie.module';

@Module({
  imports: [MovieModule, CinemaModule],
  controllers: [SearchController],
  providers: [SearchService, PrismaService],
  exports: [SearchService],
})
export class SearchModule {}
