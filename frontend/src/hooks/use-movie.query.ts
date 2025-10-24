import { useQuery } from '@tanstack/react-query';
import { movieService } from '../services/movie/movie.service';
import type {
  GetMovieRequest,
  GetMovieShowtimeRequest,
} from '../services/movie/dto/get-movie.request';

export const useMovieQuery = (request: GetMovieRequest) => {
  return useQuery({
    queryKey: ['movie', request],
    queryFn: () => movieService.getMovies(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    refetchOnMount: 'always', // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};

export const useMovieShowtimeQuery = (request: GetMovieShowtimeRequest) => {
  return useQuery({
    queryKey: ['movie-showtime', request],
    queryFn: () => movieService.getMovieShowtime(request),
    staleTime: 1000 * 60 * 5, // 5 minutes data fresh
    refetchOnWindowFocus: false,
    refetchOnMount: 'always', // refetch when component mount
    // refetchOnReconnect: true, // refetch when component reconnect
    select: data => data.data,
  });
};
