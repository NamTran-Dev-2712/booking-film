import type { CinemaResponse } from '../../cinema/dto/get-cinema.response';
import type { MovieResponse } from '../../movie/dto/get-movie.response';

export interface GetSearchResponse {
  movies: MovieResponse[];
  cinemas: CinemaResponse[];
  totalMovies: number;
  totalCinemas: number;
}
