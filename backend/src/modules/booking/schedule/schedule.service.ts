import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { CreateScheduleRequest } from './dto/create-schedule.request';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { CinemaService } from '../cinema/cinema.service';
import { SeatService } from '../seat/seat.service';
import { TheaterService } from '../theater/theater.service';
import dayjs from 'dayjs';
import {
  GetScheduleDetailBookingRequest,
  GetScheduleQuickBookingRequest,
  GetScheduleRequest,
} from './dto/get-schedule.request';
import { Prisma, Role, ScheduleStatus } from '@prisma/client';
import {
  GetDayFutureResponse,
  GetScheduleByIdResponse,
  GetScheduleDetailBooking,
  GetScheduleQuickBookingResponse,
  GetScheduleResponse,
  ScheduleByDay,
} from './dto/get-schedule.response';
import { UpdateScheduleRequest } from './dto/update-schedule.request';
import { getDayMonthYearVn } from 'src/common/helpers/get-day-vn';
import { GetDayScheduleRequest } from './dto/get-day-schedule.request';
import { MovieService } from 'src/modules/content/movie/movie.service';

@Injectable()
export class ScheduleService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly cinemaService: CinemaService,
    private readonly movieService: MovieService,
    private readonly seatService: SeatService,
    private readonly theaterService: TheaterService,
  ) {}

  // create schedule
  async createSchedule(
    createScheduleRequest: CreateScheduleRequest,
    user: PayloadJwt,
  ) {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    if (!cinema) throw new NotFoundException('Cinema not found');

    const theater = await this.theaterService.checkTheaterExistsWithId(
      createScheduleRequest.theater_id,
    );
    if (!theater) throw new NotFoundException('Theater not found');

    const totalSeat = await this.seatService.getTotalSeatByTheaterId(
      theater.id,
    );

    const release = dayjs(createScheduleRequest.datetime).toDate();
    const dateVn = getDayMonthYearVn(createScheduleRequest.datetime);

    await this.checkScheduleAllowedToCreate(
      createScheduleRequest.movie_id,
      createScheduleRequest.theater_id,
      release,
    );

    const schedule = await this.prismaService.schedule.create({
      data: {
        cinemaId: cinema.id,
        movieId: createScheduleRequest.movie_id,
        theaterId: theater.id,
        releaseDateTime: release,
        dateVn,
        totalSeat,
      },
    });

    return schedule;
  }

  // get schedule
  async getSchedule(getScheduleRequest: GetScheduleRequest, user: PayloadJwt) {
    const { page, limit, theater_id, start_date, end_date, status } =
      getScheduleRequest;

    const cinema =
      user && user.role === Role.MANAGER
        ? await this.cinemaService.getCinemaByManagerId(user.id)
        : null;

    const condition: Prisma.ScheduleWhereInput = {
      cinemaId: cinema?.id,
      theaterId: theater_id,
      ...((start_date || end_date) && {
        releaseDateTime: {
          ...(start_date && { gte: new Date(start_date) }),
          ...(end_date && { lte: new Date(end_date) }),
        },
      }),
      status: status,
      isDelete: false,
    };

    const [schedules, total] = await Promise.all([
      this.prismaService.schedule.findMany({
        where: condition,
        orderBy: {
          releaseDateTime: 'desc',
        },
        take: limit,
        skip: (page - 1) * limit,
        select: this.selectDataResponse(),
      }),
      this.prismaService.schedule.count({
        where: condition,
      }),
    ]);

    const response: GetScheduleResponse = {
      total,
      page,
      limit,
      schedules: schedules.map((schedule) => ({
        id: schedule.id,
        movie: {
          id: schedule.movie.id,
          title_vi: schedule.movie.titleVi,
          title_en: schedule.movie.titleEn,
          thumbnail: schedule.movie.thumbnail,
        },
        theater: schedule.theater,
        release_date_time: schedule.releaseDateTime,
        total_seat: schedule.totalSeat,
        total_booked: schedule.totalSeatBooked,
        status: schedule.status,
        is_full: schedule.isFull,
      })),
    };

    return response;
  }

  // get schedule by movie slug
  async getScheduleByMovieSlug(
    slug: string,
    request: GetScheduleDetailBookingRequest,
  ): Promise<GetScheduleDetailBooking> {
    const { province } = request;
    const days = await this.prismaService.schedule.groupBy({
      by: 'dateVn',
      where: {
        movie: {
          OR: [{ slugVi: slug }, { slugEn: slug }],
          isDeleted: false,
          status: { not: 'INACTIVE' },
        },
        isDelete: false,
        status: 'ACTIVE',
        releaseDateTime: { gte: new Date() },
      },
      orderBy: { dateVn: 'asc' },
      take: 5,
    });

    if (!days) {
      throw new NotFoundException('Do not have schedule');
    }
    const scheduleByDay = await Promise.all(
      days.map(async (d): Promise<ScheduleByDay> => {
        const cinemas = await this.cinemaService.getCinemaScheduleByMovieAndDay(
          slug,
          d.dateVn,
          province,
        );
        return {
          date: this.cinemaService.toShowDate(d.dateVn), // 00:00 theo VN
          showtimes: cinemas,
        };
      }),
    );

    return {
      scheduleByDay,
      total: scheduleByDay.length,
    };
  }

  async getScheduleQuickBooking(request: GetScheduleQuickBookingRequest) {
    const { movie_slug, cinema_id, date } = request;
    if (cinema_id) {
      const cinema = await this.cinemaService.getCinemaById(cinema_id);
      if (!cinema) throw new NotFoundException('Cinema not found');
    }

    if (movie_slug) {
      const movie = await this.movieService.getMovieBySlug(movie_slug);
      if (!movie) throw new NotFoundException('Movie not found');
    }

    const schedules = await this.prismaService.schedule.findMany({
      where: {
        movie: {
          OR: [{ slugVi: movie_slug }, { slugEn: movie_slug }],
          isDeleted: false,
          status: 'SHOWING',
        },
        isDelete: false,
        status: 'ACTIVE',
        releaseDateTime: { gte: new Date() },
        ...(cinema_id && { cinemaId: cinema_id }),
        ...(date && { dateVn: date }),
      },
      orderBy: { releaseDateTime: 'asc' },
      select: {
        id: true,
        releaseDateTime: true,
        totalSeatBooked: true,
        dateVn: true,
        isFull: true,
      },
    });

    const response: GetScheduleQuickBookingResponse = {
      total: schedules.length,
      schedules: schedules.map((schedule) => ({
        id: schedule.id,
        release_date_time: schedule.releaseDateTime,
        total_booked: schedule.totalSeatBooked,
        day_vn: schedule.dateVn,
        is_full: schedule.isFull,
      })),
    };
    return response;
  }

  async getAllFutureActiveDays(query: GetDayScheduleRequest) {
    const { cinema_id, movie_slug } = query;
    const today = new Date();
    const schedules = await this.prismaService.schedule.groupBy({
      by: 'dateVn',
      where: {
        status: 'ACTIVE',
        releaseDateTime: {
          gt: today,
        },
        ...(cinema_id && { cinemaId: cinema_id }),
        ...(movie_slug && {
          movie: {
            OR: [{ slugVi: movie_slug }, { slugEn: movie_slug }],
          },
        }),
      },
      orderBy: {
        dateVn: 'asc',
      },
    });
    const response: GetDayFutureResponse = {
      dates: schedules.map((s) => s.dateVn),
    };

    return response;
  }

  // get schedule by id
  async getScheduleById(id: number) {
    const schedule = await this.prismaService.schedule.findUnique({
      where: {
        id,
        isDelete: false,
      },
    });

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }

    const response: GetScheduleByIdResponse = {
      id: schedule.id,
      movie_id: schedule.movieId,
      theater_id: schedule.theaterId,
      release_date_time: schedule.releaseDateTime,
      total_seat: schedule.totalSeat,
      total_booked: schedule.totalSeatBooked,
      status: schedule.status,
      is_full: schedule.isFull,
    };

    return response;
  }

  // delete schedule
  async deleteSchedule(id: number, user: PayloadJwt) {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);

    const schedule = await this.prismaService.schedule.findUnique({
      where: {
        id,
        cinemaId: cinema?.id,
      },
    });

    if (schedule && schedule?.totalSeatBooked > 0) {
      throw new BadRequestException('Cannot delete schedule with booked seats');
    }

    await this.prismaService.schedule.update({
      where: {
        id,
      },
      data: {
        isDelete: true,
      },
    });

    return {
      message: 'Delete schedule successfully',
    };
  }

  // active schedule
  async activeSchedule(id: number, user: PayloadJwt) {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);

    const schedule = await this.prismaService.schedule.findUnique({
      where: {
        id,
        cinemaId: cinema?.id,
      },
    });

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }

    await this.prismaService.schedule.update({
      where: {
        id,
      },
      data: {
        status: ScheduleStatus.ACTIVE,
      },
    });

    return {
      message: 'Active schedule successfully',
    };
  }

  // update schedule
  async updateSchedule(
    id: number,
    updateScheduleRequest: UpdateScheduleRequest,
    user: PayloadJwt,
  ) {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);

    const schedule = await this.prismaService.schedule.findUnique({
      where: { id, cinemaId: cinema?.id },
    });
    if (!schedule) throw new NotFoundException('Schedule not found');
    if (schedule.totalSeatBooked > 0)
      throw new BadRequestException('Cannot update schedule with booked seats');

    const totalSeat = await this.seatService.getTotalSeatByTheaterId(
      updateScheduleRequest.theater_id,
    );

    const release = dayjs(updateScheduleRequest.datetime).toDate();
    const dateVn = getDayMonthYearVn(updateScheduleRequest.datetime);

    await this.prismaService.schedule.update({
      where: { id },
      data: {
        cinemaId: cinema.id,
        movieId: updateScheduleRequest.movie_id,
        theaterId: updateScheduleRequest.theater_id,
        releaseDateTime: release,
        dateVn,
        totalSeat,
      },
    });

    return { message: 'Update schedule successfully' };
  }

  // data response
  selectDataResponse() {
    return {
      id: true,
      movie: {
        select: {
          id: true,
          titleVi: true,
          titleEn: true,
          thumbnail: true,
        },
      },
      theater: {
        select: {
          id: true,
          name: true,
        },
      },
      releaseDateTime: true,
      dateVn: true,
      totalSeat: true,
      totalSeatBooked: true,
      status: true,
      isFull: true,
    };
  }

  // check schedule allowed to create
  async checkScheduleAllowedToCreate(
    movieId: number,
    theaterId: number,
    datetime: Date,
  ) {
    // get movie by id
    const movie = await this.prismaService.movie.findUnique({
      where: { id: movieId },
      select: { duration: true },
    });

    if (!movie || !movie.duration) {
      throw new BadRequestException('Movie duration not found');
    }

    // determine start and end time
    const startTime = dayjs(datetime);
    const endTime = startTime.add(movie.duration + 30, 'minute'); // movie + 30m break

    // Query the screening schedules in the same room that have overlapping times
    const overlapSchedules = await this.prismaService.schedule.findMany({
      where: {
        theaterId,
        isDelete: false,
        AND: [
          { releaseDateTime: { lte: endTime.toDate() } },
          {
            movie: { duration: { not: null } },
          },
        ],
      },
      include: {
        movie: { select: { duration: true } },
      },
    });

    // check overlap
    const isConflict = overlapSchedules.some((schedule) => {
      const existingStart = dayjs(schedule.releaseDateTime);
      const existingEnd = existingStart
        .add(schedule.movie.duration || 0, 'minute')
        .add(30, 'minute');
      return startTime.isBefore(existingEnd) && endTime.isAfter(existingStart);
    });

    if (isConflict) {
      throw new BadRequestException(
        'The theater is not available at this time',
      );
    }

    return true;
  }
}
