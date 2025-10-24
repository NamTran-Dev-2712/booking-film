export interface MovieShowtime {
  movie: {
    slugVi: string;
    slugEn: string;
    titleVi: string;
    titleEn: string;
    thumbnail: string;
    premiereDate?: Date | null;
    duration?: number | null;
    ageCondition: number | null;
    rating: number | null;
    status: string;
    movieType: string;
    subType: string;
    country: string | null;
    manufacturer: {
      id: number;
      name: string;
    } | null;
    categories: {
      id: number;
      nameEn: string;
      nameVi: string;
    }[];
  };

  cinemas: {
    id: number;
    name: string;
    addressDetail: string;
    ward: string;
    province: string;
    schedules: {
      id: number;
      releaseDateTime: Date;
      dateVn: string;
      isFull: boolean;
    }[];
  }[];
}

export interface GetMovieShowtimeResponseDto {
  movies: MovieShowtime[];
  total: number;
  page: number;
  limit: number;
}
