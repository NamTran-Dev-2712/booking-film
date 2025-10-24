import { Injectable } from '@nestjs/common';
import { GetSearchRequest } from './dto/get-search.request';
import { PrismaService } from 'src/common/services/database';
import { CinemaService } from 'src/modules/booking/cinema/cinema.service';
import { MovieService } from 'src/modules/content/movie/movie.service';
import { ParticipantService } from 'src/modules/content/participant/participant.service';
import { GetSearchResponse } from './dto/get-search.response';
import { MovieOrderBy } from 'src/modules/content/movie/dto/get-movie.request';
import { CinemaOrderBy } from 'src/modules/booking/cinema/dto/get-cinema.request';

@Injectable()
export class SearchService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly cinemaService: CinemaService,
    private readonly movieService: MovieService,
  ) {}

  async getSearch(query: GetSearchRequest): Promise<GetSearchResponse> {
    let { search } = query;

    const movies = await this.movieService.getMovies({
      limit: 999,
      page: 1,
      search,
      order_by: MovieOrderBy.LATEST,
    });

    const cinemas = await this.cinemaService.getCinema({
      page: 1,
      limit: 999,
      search: search,
      orderBy: CinemaOrderBy.LATEST,
    });

    const response = {
      movies: movies.movies,
      cinemas: cinemas.cinemas,
      totalMovies: movies.total,
      totalCinemas: cinemas.total,
    };
    return response;
  }
}
