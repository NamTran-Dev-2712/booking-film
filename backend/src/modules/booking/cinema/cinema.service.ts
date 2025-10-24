import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { UploadService } from 'src/upload/upload.service';
import {
  CinemaResponse,
  CinemaShowtime,
  GetCinemaResponse,
  GetCinemaStatisticResponse,
  Province,
  ProvinceResponse,
} from './dto/get-cinema.response';
import {
  GetCinemaRequest,
  GetCinemaScheduleRequest,
} from './dto/get-cinema.request';
import { Prisma, SnackStatus } from '@prisma/client';
import { CreateCinemaRequest } from './dto/create-cinema.request';
import { UPLOAD_FOLDER } from 'src/common/utils/constants/upload.constant';
import { UpdateCinemaRequest } from './dto/update-cinema.request';
import { generateSlugWithoutId } from 'src/common/helpers/generate-slug';
import dayjs from 'dayjs';
import { MovieService } from 'src/modules/content/movie/movie.service';
import {
  DayGroupDto,
  GetCinemaMoviesShowtimesResponseDto,
  MovieDto,
  MovieWithGroupedSchedulesDto,
  ShowtimeDto,
} from './dto/get-cinema-schedule.response';
import { release } from 'os';

@Injectable()
export class CinemaService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly uploadService: UploadService,
    private readonly movieService: MovieService,
  ) {}

  private toCinemaResponse(s: any): CinemaResponse {
    return {
      id: s.id,
      name: s.name,
      image: s.image ?? null,
      slug: s.slug,
      public_id: s.publicId ?? null,
      address_detail: s.addressDetail ?? null,
      province: s.province ?? null,
      ward: s.ward ?? null,
      is_active: s.isActive ?? null,
      manager: {
        id: s.user.id,
        fullName: s.user.fullName,
        email: s.user.email,
        phone: s.user.phone,
        avatar: s.user.avatar,
      },
    };
  }

  async getCinema(query: GetCinemaRequest): Promise<GetCinemaResponse> {
    let {
      page = 1,
      limit = 20,
      search,
      orderBy = 'latest',
      is_active,
      province,
      has_showtime,
    } = query;

    page = Math.max(1, Number(page) || 1);
    limit = Math.max(1, Number(limit) || 20);

    const and: Prisma.CinemaWhereInput[] = [];

    if (typeof has_showtime === 'boolean') {
      const schedFilter: Prisma.ScheduleWhereInput = {
        releaseDateTime: { gte: new Date() },
        isDelete: false,
        status: 'ACTIVE',
      };
      and.push(
        has_showtime
          ? { schedules: { some: schedFilter } }
          : { schedules: { none: schedFilter } },
      );
    }

    if (typeof is_active === 'boolean') {
      and.push({ isActive: is_active });
    }

    if (province) {
      and.push({ province });
    }

    if (search?.trim()) {
      const q = search.trim();
      and.push({
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          {
            user: {
              is: {
                OR: [
                  { fullName: { contains: q, mode: 'insensitive' } },
                  { email: { contains: q, mode: 'insensitive' } },
                  { phone: { contains: q, mode: 'insensitive' } },
                ],
              },
            },
          },
        ],
      });
    }

    const where: Prisma.CinemaWhereInput = and.length ? { AND: and } : {};

    // orderBy mapping
    const order: Prisma.CinemaOrderByWithRelationInput =
      orderBy === 'oldest' ? { createdAt: 'asc' } : { createdAt: 'desc' };

    const [cinemas, total] = await Promise.all([
      this.prismaService.cinema.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: order,
        select: {
          id: true,
          name: true,
          province: true,
          addressDetail: true,
          ward: true,
          isActive: true,
          image: true,
          slug: true,
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
        },
      }),
      this.prismaService.cinema.count({ where }),
    ]);

    const cinemaResponse: CinemaResponse[] = cinemas.map(this.toCinemaResponse);

    return {
      cinemas: cinemaResponse,
      total,
      page,
      limit,
    };
  }

  async getCinemaWithSchedule(
    slug: string,
    request: GetCinemaScheduleRequest,
  ): Promise<GetCinemaMoviesShowtimesResponseDto> {
    const { status } = request;
    const cinema = await this.getCinemaBySlug(slug);

    if (!cinema)
      throw new NotFoundException(`Cinema with slug "${slug}" not found`);

    const schedule = await this.prismaService.schedule.findMany({
      where: {
        cinemaId: cinema.id,
        releaseDateTime: { gte: new Date() },
        isDelete: false,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        movie: {
          select: {
            slugVi: true,
          },
        },
        releaseDateTime: true,
        isFull: true,
        dateVn: true,
      },
      orderBy: {
        releaseDateTime: 'asc',
      },
    });

    const movies = await this.movieService.getMovieShowtime({
      limit: 999,
      page: 1,
      status: status ?? 'SHOWING',
    });

    // map movie with schedule group by day
    const moviesResponse: MovieWithGroupedSchedulesDto[] = movies.movies.map(
      (m) => {
        const schedules = schedule.filter(
          (s) => s.movie.slugVi === m.movie.slugVi,
        );

        const dayMap = new Map<string, ShowtimeDto[]>();
        for (const s of schedules) {
          const key = s.dateVn;
          const showtime: ShowtimeDto = {
            id: s.id,
            dateVn: s.dateVn,
            releaseDateTime: s.releaseDateTime,
            isFull: s.isFull ?? false,
          };
          if (!dayMap.has(key)) dayMap.set(key, []);
          dayMap.get(key)?.push(showtime);
        }
        const days: DayGroupDto[] = [...dayMap.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([dateVn, showtimes]) => ({
            dateVn,
            showtimes,
          }));

        // map MovieDto từ m.movie
        const movie: MovieDto = {
          slugVi: m.movie.slugVi,
          slugEn: m.movie.slugEn,
          titleVi: m.movie.titleVi,
          titleEn: m.movie.titleEn,
          thumbnail: m.movie.thumbnail,
          duration: m.movie.duration ?? null,
          rating: Number(m.movie.rating ?? 0),
          country: m.movie.country ?? null,
          ageCondition: m.movie.ageCondition ?? null,
          movieType: m.movie.movieType,
          subType: m.movie.subType,
          status: m.movie.status,
          categories: (m.movie.categories ?? []).map((c) => ({
            id: c.id,
            nameVi: c.nameVi,
            nameEn: c.nameEn,
          })),
        };

        return { movie, days };
      },
    );

    const response: GetCinemaMoviesShowtimesResponseDto = {
      movies: moviesResponse,
      total: movies.total,
    };
    return response;
  }

  async getCinemaBySlug(slug: string): Promise<CinemaResponse> {
    const cinema = await this.prismaService.cinema.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        province: true,
        addressDetail: true,
        ward: true,
        isActive: true,
        image: true,
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatar: true,
          },
        },
      },
    });
    if (!cinema)
      throw new NotFoundException(`Cinema with slug "${slug}" not found`);
    return this.toCinemaResponse(cinema);
  }

  async getCinemaById(id: number): Promise<CinemaResponse> {
    const cinema = await this.prismaService.cinema.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        province: true,
        addressDetail: true,
        ward: true,
        isActive: true,
        image: true,
        user: {
          // <— manager
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatar: true,
          },
        },
      },
    });

    if (!cinema) {
      throw new NotFoundException(`Cinema with id ${id} not found`);
    }

    return this.toCinemaResponse(cinema);
  }

  // Get schedule cinema by movie and day
  async getCinemaScheduleByMovieAndDay(
    movieSlug: string,
    date: string,
    province?: string,
  ): Promise<CinemaShowtime[]> {
    const cinemas = await this.prismaService.cinema.findMany({
      where: {
        ...(province && { province }),
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        province: true,
        ward: true,
        addressDetail: true,
        schedules: {
          where: {
            isDelete: false,
            status: 'ACTIVE',
            releaseDateTime: { gte: new Date() },
            ...(date && { dateVn: date }),
            movie: {
              isDeleted: false,
              status: { not: 'INACTIVE' },
              OR: [{ slugEn: movieSlug }, { slugVi: movieSlug }],
            },
          },
          orderBy: { releaseDateTime: 'asc' },
          select: {
            id: true,
            isFull: true,
            dateVn: true,
            releaseDateTime: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Mapping response
    const result: CinemaShowtime[] = cinemas.map((c) => ({
      id: c.id,
      name: c.name,
      province: c.province,
      ward: c.ward,
      address_detail: c.addressDetail,
      schedules: c.schedules.map((s) => ({
        id: s.id,
        isFull: s.isFull,
        releaseDateTime: s.releaseDateTime,
        day_vn: s.dateVn,
      })),
    }));
    return result;
  }

  // get cinema by user id (manager)
  async getCinemaByManagerId(userId: number) {
    const cinema = await this.prismaService.cinema.findFirst({
      where: { userId },
      select: {
        id: true,
      },
    });

    if (!cinema) {
      throw new NotFoundException(`Cinema with user id ${userId} not found`);
    }

    return cinema;
  }

  // get cinema provine
  async getCinemaProvince() {
    const provinces = await this.prismaService.cinema.findMany({
      where: {
        isActive: true,
      },
      distinct: ['province'],
      select: {
        province: true,
      },
      orderBy: { province: 'asc' },
    });

    const provinceResponse: Province[] = provinces.map((p) => {
      return {
        province: p.province,
      };
    });

    const response: ProvinceResponse = {
      province: provinceResponse,
      total: provinceResponse.length,
    };
    return response;
  }

  async createCinema(
    dto: CreateCinemaRequest,
    thumbnail: File,
  ): Promise<CinemaResponse> {
    // check name
    if (await this.isCinemaNameExist(dto.name)) {
      throw new BadRequestException('Cinema name already exists');
    }

    // check slug
    const slug = await generateSlugWithoutId(dto.name);
    const cinemaExistSlug = await this.isSlugExist(slug);
    if (cinemaExistSlug) {
      throw new BadRequestException(
        `Cinema ${cinemaExistSlug.name} already exists`,
      );
    }

    // check manager
    if (await this.isManagerBelongToAnyCinema(dto.userId)) {
      throw new BadRequestException(`Manager already manager another cinema`);
    }

    // upload thumbnail
    const image = await this.uploadService.uploadAvatarInFolder(
      thumbnail,
      UPLOAD_FOLDER.CINEMAS,
    );

    const result = await this.prismaService.$transaction(async (tx) => {
      // create
      const created = await tx.cinema.create({
        data: {
          name: dto.name,
          image: image.secure_url,
          publicId: image.public_id,
          province: dto.province,
          slug: slug,
          addressDetail: dto.addressDetail,
          ward: dto.ward,
          userId: dto.userId,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          slug: true,
          province: true,
          addressDetail: true,
          ward: true,
          publicId: true,
          isActive: true,
          image: true,
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
        },
      });

      // get snack
      const snacks = await tx.snack.findMany({
        where: { isDeleted: false },
        select: { id: true },
      });

      // create snack cinema
      if (snacks.length > 0) {
        await tx.snackCinema.createMany({
          data: snacks.map((s) => ({
            cinemaId: created.id,
            snackId: s.id,
            status: SnackStatus.ACTIVE,
          })),
          skipDuplicates: true,
        });
      }

      return created;
    });
    return this.toCinemaResponse(result);
  }

  async updateCinema(
    id: number,
    dto: UpdateCinemaRequest,
    thumbnail?: File,
  ): Promise<CinemaResponse> {
    const current = await this.prismaService.cinema.findUnique({
      where: { id },
      select: { id: true, name: true },
    });
    if (!current) throw new NotFoundException(`Cinema ${id} not found`);

    if (await this.isCinemaNameExist(dto.name, id)) {
      throw new BadRequestException('Cinema name already exists');
    }

    // check slug
    let slug;
    if (current.name !== dto.name) {
      slug = await generateSlugWithoutId(dto.name);
      const cinemaExistSlug = await this.isSlugExist(slug);
      if (cinemaExistSlug) {
        throw new BadRequestException(
          `Cinema ${cinemaExistSlug.name} already exists`,
        );
      }
    }

    // check manager
    if (await this.isManagerBelongToAnyCinema(dto.userId, id)) {
      throw new BadRequestException(`Manager already manager another cinema`);
    }

    let uploaded;
    if (thumbnail) {
      uploaded = await this.uploadService.uploadAvatarInFolder(
        thumbnail,
        UPLOAD_FOLDER.CINEMAS,
      );
    }

    const data: Prisma.CinemaUpdateInput = {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.name !== undefined && slug !== undefined && { slug }),
      ...(dto.addressDetail !== undefined && {
        addressDetail: dto.addressDetail,
      }),
      ...(dto.province !== undefined && { province: dto.province }),
      ...(dto.ward !== undefined && { ward: dto.ward }),
      ...(dto.userId !== undefined && { userId: dto.userId }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      ...(thumbnail &&
        uploaded.thumbnail !== undefined && {
          thumbnail: uploaded.thumbnail,
        }),
      ...(thumbnail &&
        uploaded.public_id !== undefined && {
          publicId: uploaded.public_id,
        }),
    };

    // 4) Update DB
    const updated = await this.prismaService.cinema.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        slug: true,
        province: true,
        addressDetail: true,
        ward: true,
        isActive: true,
        image: true,
        user: {
          // <— manager
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            avatar: true,
          },
        },
      },
    });
    return this.toCinemaResponse(updated);
  }

  // get snack statistic
  async getCinemaStatistic() {
    const [totalCinema, increaseInMonth] = await Promise.all([
      this.prismaService.cinema.count(),

      this.prismaService.cinema.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
      }),
    ]);

    const response: GetCinemaStatisticResponse = {
      increase_in_month: increaseInMonth,
      total_cinema: totalCinema,
    };
    return response;
  }

  async isCinemaNameExist(name: string, excludeId?: number): Promise<boolean> {
    const found = await this.prismaService.cinema.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' }, // so sánh không phân biệt hoa/thường
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });

    return !!found;
  }

  async isSlugExist(slug: string, excludeId?: number) {
    const cinema = await this.prismaService.cinema.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true, name: true },
    });
    return cinema;
  }

  async isManagerBelongToAnyCinema(
    managerId: number,
    excludeId?: number,
  ): Promise<boolean> {
    const found = await this.prismaService.cinema.findFirst({
      where: {
        userId: managerId,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });

    return !!found;
  }

  toShowDate = (d: string | Date): Date => {
    return dayjs(d).toDate();
  };
}
