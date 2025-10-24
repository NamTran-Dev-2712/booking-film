import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateMovieRequest } from './dto/create-movie.request';
import { PrismaService } from 'src/common/services/database';
import { UploadService } from 'src/upload/upload.service';
import { UPLOAD_FOLDER } from 'src/common/utils/constants/upload.constant';
import { generateSlugWithoutId } from 'src/common/helpers/generate-slug';
import { MovieCategoryService } from '../movie_category/movie_category.service';
import { MovieParticipantService } from '../movie_participant/movie_participant.service';
import {
  MovieStatus,
  MovieType,
  ParticipantType,
  Prisma,
  SubType,
} from '@prisma/client';
import { nanoid } from 'nanoid';
import {
  GetMovieRequest,
  GetMovieShowtimeRequestDto,
  MovieOrderBy,
} from './dto/get-movie.request';
import {
  CountryResponse,
  GetFilterResponse,
  GetMovieDetailResponse,
  GetMovieResponse,
  GetMovieShowtimeResponseDto,
  GetMovieStatisticResponse,
  MovieResponse,
  MovieShowtime,
} from './dto/get-movie.response';
import { UpdateMovieRequest } from './dto/update-movie.request';
import { getDayMonthYearVn } from 'src/common/helpers/get-day-vn';

@Injectable()
export class MovieService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly uploadService: UploadService,
    private readonly movieCategoryService: MovieCategoryService,
    private readonly movieParticipantService: MovieParticipantService,
  ) {}

  // create movie
  async createMovie(createMovieRequest: CreateMovieRequest, thumbnail: File) {
    // check if movie name exist
    const isNameMovieExist = await this.isNameMovieExist(
      createMovieRequest.title_vi,
      createMovieRequest.title_en,
    );
    if (isNameMovieExist) {
      throw new HttpException(
        'Movie name already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    // upload thumbnail
    const thumbnailUrl = await this.uploadService.uploadAvatarInFolder(
      thumbnail,
      UPLOAD_FOLDER.MOVIES,
    );

    // generate slug
    const slugVi = await generateSlugWithoutId(createMovieRequest.title_vi);
    const slugEn = await generateSlugWithoutId(createMovieRequest.title_en);

    // create movie
    const movie = await this.prismaService.movie.create({
      data: {
        titleVi: createMovieRequest.title_vi,
        titleEn: createMovieRequest.title_en,
        slugVi,
        slugEn,
        thumbnail: thumbnailUrl.secure_url,
        publicId: thumbnailUrl.public_id,
        ...(createMovieRequest.description_vi && {
          descriptionVi: createMovieRequest.description_vi,
        }),
        ...(createMovieRequest.description_en && {
          descriptionEn: createMovieRequest.description_en,
        }),
        ...(createMovieRequest.duration && {
          duration: createMovieRequest.duration,
        }),
        ...(createMovieRequest.age_condition && {
          ageCondition: createMovieRequest.age_condition,
        }),
        ...(createMovieRequest.premiere_date && {
          premiereDate: new Date(createMovieRequest.premiere_date),
        }),
        ...(createMovieRequest.country_code && {
          countryCode: createMovieRequest.country_code,
        }),
        ...(createMovieRequest.country && {
          country: createMovieRequest.country,
        }),
        ...(createMovieRequest.movie_type && {
          movieType: createMovieRequest.movie_type,
        }),
        ...(createMovieRequest.sub_type && {
          subType: createMovieRequest.sub_type,
        }),
        ...(createMovieRequest.trailer_url && {
          trailerLink: createMovieRequest.trailer_url,
        }),
        ...(createMovieRequest.manufacturer_id && {
          manufacturerId: createMovieRequest.manufacturer_id,
        }),
      },
      select: {
        id: true,
      },
    });

    const version = this.createVersion(movie.id);
    await this.prismaService.movie.update({
      where: {
        id: movie.id,
      },
      data: {
        version,
      },
    });

    // create additional information
    const [movieCategory, movieDirector, movieActor] = await Promise.all([
      this.movieCategoryService.createCategoryOfMovie(
        movie.id,
        createMovieRequest.category_ids,
      ),
      this.movieParticipantService.createParticipantOfMovie(
        movie.id,
        createMovieRequest.director_ids,
        ParticipantType.DIRECTOR,
      ),
      this.movieParticipantService.createParticipantOfMovie(
        movie.id,
        createMovieRequest.actor_ids,
        ParticipantType.ACTOR,
      ),
    ]);

    return movie;
  }

  // get movie
  async getMovies(query: GetMovieRequest) {
    const {
      page,
      limit,
      age_condition,
      movie_type,
      sub_type,
      search,
      category_id,
      order_by,
      start_date,
      end_date,
      country_code,
      status,
      year,
      has_showtime_cinema_id,
    } = query;

    // has year filter with year
    const y = typeof year === 'string' ? Number(year) : year;
    const dateRange =
      (y ? this.buildYearRange(y) : undefined) ??
      (start_date || end_date
        ? {
            ...(start_date ? { gte: new Date(start_date) } : {}),
            ...(end_date ? { lte: new Date(end_date) } : {}),
          }
        : undefined);

    const condition: Prisma.MovieWhereInput = {
      isDeleted: false,
      ...(status && { status }),
      ...(age_condition && { ageCondition: age_condition }),
      ...(movie_type && { movieType: movie_type }),
      ...(sub_type && { subType: sub_type }),
      ...(country_code && { countryCode: country_code }),
      ...(category_id && { categories: { some: { categoryId: category_id } } }),
      ...(dateRange && { premiereDate: dateRange }),
      ...(has_showtime_cinema_id && {
        schedules: {
          some: {
            isFull: false,
            cinemaId: has_showtime_cinema_id,
            releaseDateTime: { gte: new Date() },
          },
        },
      }),
      ...(search?.trim()
        ? {
            OR: [
              { titleVi: { contains: search, mode: 'insensitive' } },
              { titleEn: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy = this.buildOrderBy(order_by);

    const [movies, total] = await Promise.all([
      this.prismaService.movie.findMany({
        where: condition,
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
        select: {
          id: true,
          titleVi: true,
          titleEn: true,
          slugVi: true,
          slugEn: true,
          thumbnail: true,
          categories: {
            select: {
              id: true,
              category: { select: { id: true, nameVi: true, nameEn: true } },
            },
          },
          premiereDate: true,
          duration: true,
          trailerLink: true,
          ageCondition: true,
          rating: true,
          status: true,
          movieType: true,
          subType: true,
          country: true,
          createdAt: true,
        },
      }),
      this.prismaService.movie.count({ where: condition }),
    ]);

    const movieResponse: MovieResponse[] = movies.map((m) => ({
      id: m.id,
      title_vi: m.titleVi,
      title_en: m.titleEn,
      slug_vi: m.slugVi,
      slug_en: m.slugEn,
      thumbnail: m.thumbnail,
      premiere_date: m.premiereDate ?? null,
      duration: m.duration ?? null,
      age_condition: m.ageCondition ?? null,
      status: m.status,
      categories: m.categories,
      trailer_link: m.trailerLink,
      rating: m.rating,
      movie_type: m.movieType,
      sub_type: m.subType,
      country: m.country ?? null,
      create_at: m.createdAt,
    }));

    return {
      movies: movieResponse,
      total,
      page,
      limit,
    } satisfies GetMovieResponse;
  }

  async getMoviesByParticipant(slug: string) {
    // get movies
    const movies = await this.prismaService.movie.findMany({
      where: {
        isDeleted: false,
        participants: { some: { participant: { slug } } },
      },
      select: {
        id: true,
        titleVi: true,
        titleEn: true,
        slugVi: true,
        slugEn: true,
        thumbnail: true,
        premiereDate: true,
        duration: true,
        ageCondition: true,
        rating: true,
        status: true,
        movieType: true,
        subType: true,
        country: true,
        createdAt: true,
      },
    });

    const movieResponse: MovieResponse[] = movies.map((movie) => {
      return {
        id: movie.id,
        title_vi: movie.titleVi,
        title_en: movie.titleEn,
        slug_vi: movie.slugVi,
        slug_en: movie.slugEn,
        thumbnail: movie.thumbnail,
        premiere_date: movie.premiereDate || null,
        duration: movie.duration || null,
        age_condition: movie.ageCondition || null,
        status: movie.status,
        rating: movie.rating,
        movie_type: movie.movieType,
        sub_type: movie.subType,
        country: movie.country || null,
        create_at: movie.createdAt,
      };
    });
    const response: GetMovieResponse = {
      movies: movieResponse,
      total: movieResponse.length,
      page: 1,
      limit: 0,
    };

    return response;
  }

  // get info for filter
  async getMovieFilter(): Promise<GetFilterResponse> {
    const [countryRows, yearRows] = await Promise.all([
      this.prismaService.movie.findMany({
        where: { isDeleted: false, country: { not: null } },
        distinct: ['country', 'countryCode'],
        select: { country: true, countryCode: true },
        orderBy: { country: 'asc' },
      }),
      this.prismaService.movie.findMany({
        where: { isDeleted: false, premiereDate: { not: null } },
        distinct: ['premiereDate'],
        select: { premiereDate: true },
        orderBy: { premiereDate: 'asc' },
      }),
    ]);

    const countries: CountryResponse[] = countryRows
      .filter(
        (c): c is { country: string; countryCode: string | null } =>
          !!c.country && c.country.trim() !== '',
      )
      .map((c) => ({
        country: c.country,
        country_code: c.countryCode ?? null,
      }));

    const yearsSet = new Set<number>();
    for (const row of yearRows) {
      if (row.premiereDate) {
        yearsSet.add(row.premiereDate.getFullYear());
      }
    }
    const years = Array.from(yearsSet)
      .sort((a, b) => b - a)
      .map((y) => ({ year: y }));

    const response: GetFilterResponse = {
      countries,
      years,
      total: countries.length,
    };

    return response;
  }

  async getMovieShowtime(
    request: GetMovieShowtimeRequestDto,
  ): Promise<GetMovieShowtimeResponseDto> {
    const { limit, page, cinema_id, date, movie_slug, status } = request;
    const skip = (page - 1) * limit;
    const slug = movie_slug?.trim() || undefined;

    // Build schedule filter
    const scheduleFilter: Prisma.ScheduleWhereInput = {
      status: 'ACTIVE',
      releaseDateTime: { gte: new Date() },
    };
    if (cinema_id != null) {
      scheduleFilter.cinema = { id: cinema_id };
    }
    if (date) {
      scheduleFilter.dateVn = getDayMonthYearVn(date);
    }

    // Build main where condition
    const where: Prisma.MovieWhereInput = {
      isDeleted: false,
      ...(status ? { status: status } : { status: 'SHOWING' }),
      ...(slug ? { OR: [{ slugVi: slug }, { slugEn: slug }] } : {}),
    };

    // Get total count
    const total = await this.prismaService.movie.count({ where });

    // Get movie data with schedules
    const moviesRaw = await this.prismaService.movie.findMany({
      where,
      select: {
        slugVi: true,
        country: true,
        slugEn: true,
        titleVi: true,
        titleEn: true,
        thumbnail: true,
        premiereDate: true,
        duration: true,
        ageCondition: true,
        rating: true,
        status: true,
        movieType: true,
        subType: true,
        manufacturer: {
          select: { id: true, name: true },
        },
        categories: {
          select: {
            id: true,
            category: {
              select: { id: true, nameEn: true, nameVi: true },
            },
          },
        },
        schedules: {
          where: Object.keys(scheduleFilter).length
            ? scheduleFilter
            : undefined,
          orderBy: { releaseDateTime: 'asc' },
          select: {
            id: true,
            dateVn: true,
            isFull: true,
            releaseDateTime: true,
            cinema: {
              select: {
                id: true,
                name: true,
                addressDetail: true,
                province: true,
                ward: true,
              },
            },
          },
        },
      },
      skip,
      take: limit,
    });

    // Format data to match MovieShowtime DTO
    const movies: MovieShowtime[] = moviesRaw.map((m) => ({
      movie: {
        slugVi: m.slugVi,
        slugEn: m.slugEn,
        titleVi: m.titleVi,
        titleEn: m.titleEn,
        thumbnail: m.thumbnail,
        premiereDate: m.premiereDate,
        duration: m.duration,
        ageCondition: m.ageCondition,
        rating: m.rating,
        status: m.status,
        movieType: m.movieType,
        subType: m.subType,
        country: m.country,
        manufacturer: m.manufacturer,
        categories: m.categories.map((c) => ({
          id: c.category.id,
          nameEn: c.category.nameEn,
          nameVi: c.category.nameVi,
        })),
      },
      cinemas: Object.values(
        m.schedules.reduce(
          (acc, s) => {
            const cid = s.cinema.id;
            if (!acc[cid]) {
              acc[cid] = {
                id: s.cinema.id,
                name: s.cinema.name,
                addressDetail: s.cinema.addressDetail,
                ward: s.cinema.ward,
                province: s.cinema.province,
                schedules: [],
              };
            }
            acc[cid].schedules.push({
              id: s.id,
              dateVn: s.dateVn,
              isFull: s.isFull,
              releaseDateTime: s.releaseDateTime,
            });
            return acc;
          },
          {} as Record<number, any>,
        ),
      ),
    }));

    return {
      movies,
      total,
      page,
      limit,
    };
  }

  // get movie detail
  async getMovieDetail(id: number) {
    const movie = await this.prismaService.movie.findFirst({
      where: {
        id,
        isDeleted: false,
      },
      select: {
        id: true,
        titleVi: true,
        titleEn: true,
        descriptionVi: true,
        descriptionEn: true,
        slugVi: true,
        slugEn: true,
        thumbnail: true,
        premiereDate: true,
        duration: true,
        ageCondition: true,
        status: true,
        rating: true,
        movieType: true,
        subType: true,
        country: true,
        countryCode: true,
        trailerLink: true,
        manufacturer: {
          select: {
            id: true,
            name: true,
          },
        },
        categories: {
          select: {
            id: true,
            category: {
              select: {
                id: true,
                nameEn: true,
              },
            },
          },
        },
        participants: {
          select: {
            id: true,
            participant: {
              select: {
                id: true,
                name: true,
                avatar: true,
                type: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    return this.convertToMovieDetailResponse(movie);
  }

  // create snapshot
  async createSnapshotMovie(slug: string) {
    const movie = await this.prismaService.movie.findFirst({
      where: {
        OR: [{ slugVi: slug }, { slugEn: slug }],
        isDeleted: false,
      },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    const version =
      movie.version && movie.version.trim().length
        ? movie.version
        : this.createVersion(movie.id);
    const snap = await this.prismaService.movieSnapShot.upsert({
      where: { movieId_version: { movieId: movie.id, version } },
      update: {},
      create: this.buildSnapshotData(movie, version),
    });
    return snap;
  }
  // get movie detail by slug
  async getMovieBySlug(slug: string) {
    const movie = await this.prismaService.movie.findFirst({
      where: {
        OR: [{ slugVi: slug }, { slugEn: slug }],
        isDeleted: false,
      },
      select: {
        id: true,
        titleVi: true,
        titleEn: true,
        descriptionVi: true,
        descriptionEn: true,
        slugVi: true,
        slugEn: true,
        thumbnail: true,
        premiereDate: true,
        duration: true,
        ageCondition: true,
        status: true,
        rating: true,
        movieType: true,
        subType: true,
        country: true,
        countryCode: true,
        trailerLink: true,
        manufacturer: {
          select: {
            id: true,
            name: true,
          },
        },
        categories: {
          select: {
            id: true,
            category: {
              select: {
                id: true,
                nameEn: true,
                nameVi: true,
              },
            },
          },
        },
        participants: {
          select: {
            id: true,
            participant: {
              select: {
                id: true,
                name: true,
                avatar: true,
                type: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    return this.convertToMovieDetailResponse(movie);
  }

  // get movie by ids
  async getMoviesByIds(ids: number[]) {
    return this.prismaService.movie.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  }

  // get movie statistic
  async getMovieStatistic() {
    const [
      totalMovie,
      increaseInMonth,
      totalShowing,
      totalComingSoon,
      totalInactive,
      averageRating,
      totalVote,
    ] = await Promise.all([
      this.prismaService.movie.count(),

      this.prismaService.movie.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
      }),

      this.prismaService.movie.count({
        where: {
          status: MovieStatus.SHOWING,
        },
      }),

      this.prismaService.movie.count({
        where: {
          status: MovieStatus.COMING,
        },
      }),

      this.prismaService.movie.count({
        where: {
          status: MovieStatus.INACTIVE,
        },
      }),

      this.prismaService.movie.aggregate({
        _avg: {
          rating: true,
        },
      }),

      this.prismaService.movie.aggregate({
        _sum: {
          voteCount: true,
        },
      }),
    ]);

    const response: GetMovieStatisticResponse = {
      total_movie: totalMovie,
      increase_in_month: increaseInMonth,
      total_showing: totalShowing,
      total_coming_soon: totalComingSoon,
      total_inactive: totalInactive,
      average_rating: averageRating._avg.rating,
      total_vote: totalVote._sum.voteCount,
    };
    return response;
  }

  // update movie
  async updateMovie(id: number, data: UpdateMovieRequest, thumbnail: File) {
    // check if movie exist
    const movie = await this.prismaService.movie.findUnique({
      where: {
        id,
      },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    // check if movie name exist
    const isNameExist = await this.isNameMovieExist(
      data.title_vi,
      data.title_en,
      id,
    );
    if (isNameExist) {
      throw new HttpException(
        'Movie name already exist',
        HttpStatus.BAD_REQUEST,
      );
    }

    const slugVi = await generateSlugWithoutId(data.title_vi);
    const slugEn = await generateSlugWithoutId(data.title_en);

    if (thumbnail && movie?.thumbnail) {
      // await this.uploadService.deleteImage(movie?.thumbnail);
      const thumbnailUrl = await this.uploadService.uploadAvatarInFolder(
        thumbnail,
        UPLOAD_FOLDER.MOVIES,
      );
      movie.thumbnail = thumbnailUrl.secure_url;
      movie.publicId = thumbnailUrl.public_id;
    }

    // update info movie
    movie.titleVi = data.title_vi;
    movie.titleEn = data.title_en;
    movie.slugVi = slugVi;
    movie.slugEn = slugEn;
    movie.descriptionVi = data.description_vi ? data.description_vi : null;
    movie.descriptionEn = data.description_en ? data.description_en : null;
    movie.duration = data.duration ? data.duration : null;
    movie.ageCondition = data.age_condition ? data.age_condition : null;
    movie.premiereDate = data.premiere_date
      ? new Date(data.premiere_date)
      : null;
    movie.countryCode = data.country_code ? data.country_code : null;
    movie.country = data.country ? data.country : null;
    movie.movieType = data.movie_type;
    movie.subType = data.sub_type;
    movie.trailerLink = data.trailer_url ? data.trailer_url : null;
    movie.manufacturerId = data.manufacturer_id ? data.manufacturer_id : null;
    movie.status = data.status ? data.status : MovieStatus.INACTIVE;
    movie.version = this.createVersion(id);

    await this.prismaService.movie.update({
      where: {
        id,
      },
      data: movie,
      select: {
        id: true,
      },
    });

    // delete categories and participants
    const [deleteCategory, deleteParticipant] = await Promise.all([
      this.movieCategoryService.deleteCategoryOfMovie(id),
      this.movieParticipantService.deleteParticipantOfMovie(id),
    ]);

    // update new categories and participants
    const [newCategory, newActor, newDirector] = await Promise.all([
      this.movieCategoryService.createCategoryOfMovie(id, data.category_ids),
      this.movieParticipantService.createParticipantOfMovie(
        id,
        data.actor_ids,
        ParticipantType.ACTOR,
      ),
      this.movieParticipantService.createParticipantOfMovie(
        id,
        data.director_ids,
        ParticipantType.DIRECTOR,
      ),
    ]);

    return 'Update movie successfully';
  }

  // delete movie
  async deleteMovie(id: number) {
    await this.prismaService.movie.update({
      where: {
        id,
      },
      data: {
        isDeleted: true,
        slugVi: 'deleted' + id,
        slugEn: 'deleted' + id,
      },
    });
  }

  // check if movie name exist
  async isNameMovieExist(nameVi: string, nameEn: string, id?: number) {
    const movie = await this.prismaService.movie.findFirst({
      where: {
        OR: [
          {
            titleVi: nameVi,
          },
          {
            titleEn: nameEn,
          },
        ],
        ...(id && {
          id: {
            not: id,
          },
        }),
      },
      select: {
        id: true,
        titleVi: true,
        titleEn: true,
        slugVi: true,
        slugEn: true,
      },
    });
    return movie;
  }

  // check movie exist
  async isMovieExist(id: number) {
    const movie = await this.prismaService.movie.findFirst({
      where: {
        id,
        isDeleted: false,
      },
      select: {
        id: true,
      },
    });
    return movie;
  }

  // convert to movie detail response
  convertToMovieDetailResponse(movie: any) {
    const response: GetMovieDetailResponse = {
      id: movie.id,
      title_vi: movie.titleVi,
      title_en: movie.titleEn,
      description_vi: movie.descriptionVi,
      description_en: movie.descriptionEn,
      age_condition: movie.ageCondition,
      status: movie.status,
      thumbnail: movie.thumbnail,
      premiere_date: movie.premiereDate,
      duration: movie.duration,
      country: movie.country,
      country_code: movie.countryCode,
      trailer_link: movie.trailerLink,
      movie_type: movie.movieType,
      rating: movie.rating,
      sub_type: movie.subType,
      manufacturer: movie.manufacturer,
      categories: movie.categories,
      participants: movie.participants,
    };
    return response;
  }

  //create version

  createVersion(id: number) {
    return `${id}-${nanoid(6)}-${Date.now()}`;
  }

  // order by

  buildOrderBy(
    order_by?: MovieOrderBy,
  ): Prisma.MovieOrderByWithRelationInput[] {
    switch (order_by) {
      case MovieOrderBy.LATEST:
        // Ưu tiên premiereDate, fallback createdAt để ổn định
        return [{ premiereDate: 'desc' }, { createdAt: 'desc' }];
      case MovieOrderBy.OLDEST:
        return [{ premiereDate: 'asc' }, { createdAt: 'asc' }];
      case MovieOrderBy.VOTE_ASC:
        return [{ rating: 'asc' }, { voteCount: 'asc' }, { createdAt: 'desc' }];
      case MovieOrderBy.VOTE_DESC:
        return [
          { rating: 'desc' },
          { voteCount: 'desc' },
          { createdAt: 'desc' },
        ];
      default:
        return [{ createdAt: 'desc' }];
    }
  }

  buildYearRange(y?: number) {
    if (!y) return undefined;
    const start = new Date(Date.UTC(y, 0, 1, 0, 0, 0));
    const end = new Date(Date.UTC(y + 1, 0, 1, 0, 0, 0));
    return { gte: start, lt: end };
  }

  buildSnapshotData(movie: any, version: string) {
    return {
      movieId: movie.id,
      version,
      titleVi: movie.titleVi,
      titleEn: movie.titleEn,
      slugVi: movie.slugVi,
      slugEn: movie.slugEn,
      descriptionVi: movie.descriptionVi ?? null,
      descriptionEn: movie.descriptionEn ?? null,
      thumbnail: movie.thumbnail ?? '',
      premiereDate: movie.premiereDate ?? null,
      duration: movie.duration ?? null,
      country: movie.country ?? null,
      countryCode: movie.countryCode ?? null,
      ageCondition: movie.ageCondition ?? 0,
      movieType: movie.movieType ?? MovieType.TWO_D_MOVIE,
      subType: movie.subType ?? SubType.VIETSUB,
    };
  }
}
