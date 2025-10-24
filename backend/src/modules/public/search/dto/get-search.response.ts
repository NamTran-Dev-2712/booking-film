import { CinemaResponse } from 'src/modules/booking/cinema/dto/get-cinema.response';
import { MovieResponse } from 'src/modules/content/movie/dto/get-movie.response';

export class GetSearchResponse {
  movies: MovieResponse[];
  cinemas: CinemaResponse[];
  totalMovies: number;
  totalCinemas: number;
}
