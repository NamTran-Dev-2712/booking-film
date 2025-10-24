import type { MovieType } from '../../../common/constants/movie.constant';
import type { SubType } from '../../../common/constants/movie.constant';

export interface CreateMovieRequest {
  title_vi: string;
  title_en: string;
  description_vi: string;
  description_en: string;
  thumbnail: File;
  premiere_date: Date;
  duration: number;
  country_code: string;
  country: string;
  age_condition: number;
  movie_type: MovieType;
  sub_type: SubType;
  trailer_url: string;
  manufacturer_id: number;
  category_ids: number[];
  actor_ids: number[];
  director_ids: number[];
}
