import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTheaterRequest } from './dto/create-theater.request';
import { PrismaService } from 'src/common/services/database';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { CinemaService } from 'src/modules/booking/cinema/cinema.service';
import { SeatService } from '../seat/seat.service';
import { GetTheaterRequest } from './dto/get-theater.request';
import { Prisma } from '@prisma/client';
import { SortField } from 'src/common/utils/constants/filter.constant';
import {
  GetDetailTheaterResponse,
  GetTheaterResponse,
} from './dto/get-theater.response';
import { Role } from 'src/common/utils/constants/role.constant';
import { UpdateTheaterRequest } from './dto/update-theater.request';
import { SeatResponse } from '../seat/dto/seat.response';

@Injectable()
export class TheaterService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly cinemaService: CinemaService,
    private readonly seatService: SeatService,
  ) {}

  // create theater
  async createTheater(
    createTheaterRequest: CreateTheaterRequest,
    user: PayloadJwt,
  ) {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);

    const theaterExists = await this.checkTheaterExists(
      createTheaterRequest.name,
      cinema.id,
    );

    if (theaterExists) {
      throw new BadRequestException('Theater already exists');
    }

    // create theater
    const theater = await this.prismaService.theater.create({
      data: {
        name: createTheaterRequest.name,
        columns: createTheaterRequest.cols,
        rows: createTheaterRequest.rows,
        cinemaId: cinema.id,
        totalSeats: createTheaterRequest.total_seats,
      },
    });

    // create seat
    await this.seatService.createSeat(theater.id, createTheaterRequest.seats);

    return theater;
  }

  // get theaters
  async getTheaters(query: GetTheaterRequest, user: PayloadJwt) {
    const { name, sort, page, limit } = query;

    const cinema =
      user && user.role === Role.MANAGER
        ? await this.cinemaService.getCinemaByManagerId(user.id)
        : null;

    const condition: Prisma.TheaterWhereInput = {
      cinemaId: cinema?.id,
      name: {
        contains: name,
        mode: 'insensitive',
      },
      isDeleted: false,
    };

    const [theaters, total] = await Promise.all([
      this.prismaService.theater.findMany({
        where: condition,
        orderBy: {
          ...(!sort || sort === SortField.ALL
            ? {
                id: 'asc',
              }
            : { createdAt: sort === SortField.NEWEST ? 'desc' : 'asc' }),
        },
        select: {
          id: true,
          name: true,
          totalSeats: true,
          totalSeatMaintain: true,
          createdAt: true,
          updatedAt: true,
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prismaService.theater.count({
        where: condition,
      }),
    ]);

    // response
    const response: GetTheaterResponse = {
      theaters: theaters.map((theater) => ({
        id: theater.id,
        name: theater.name,
        total_seats: theater.totalSeats,
        total_seat_maintain: theater.totalSeatMaintain,
        created_at: theater.createdAt,
        updated_at: theater.updatedAt,
      })),
      total,
      page,
      limit,
    };

    return response;
  }

  // get detail theater
  async getDetailTheater(id: number, user: PayloadJwt) {
    await this.cinemaService.getCinemaByManagerId(user.id);

    const theater = await this.prismaService.theater.findFirst({
      where: {
        id,
      },
    });

    if (!theater) {
      throw new NotFoundException('Theater not found');
    }

    const response: GetDetailTheaterResponse = {
      theater: {
        id: theater.id,
        cinemaId: theater.cinemaId,
        name: theater.name,
        rows: theater.rows,
        columns: theater.columns,
        total_seats: theater.totalSeats,
        total_seat_maintain: theater.totalSeatMaintain,
      },
      seats: (await this.seatService.getSeatsByTheaterId(id)).map((seat) => ({
        id: seat.id,
        row: seat.row,
        column: seat.column,
        name: seat.name,
        type: seat.type,
        is_maintain: seat.isMaintain,
        is_center: seat.isCenter,
      })),
    };

    return response;
  }

  // get detail theater by scheduleId
  async getDetailTheaterByScheduleId(id: number) {
    const theater = await this.prismaService.theater.findFirst({
      where: {
        schedules: { some: { id: id } },
      },
    });

    if (!theater) {
      throw new NotFoundException('Theater not found');
    }

    const seats = await this.seatService.getSeatsByTheaterId(theater.id);
    const seatsBooked = await this.seatService.getSeatsByScheduleId(
      id,
      theater.id,
    );

    var seatResponse: SeatResponse[] = seats.map((seat) => ({
      id: seat.id,
      row: seat.row,
      column: seat.column,
      name: seat.name,
      type: seat.type,
      is_maintain: seat.isMaintain,
      is_center: seat.isCenter,
    }));

    seatResponse = seatResponse.map((seat) => ({
      ...seat,
      is_booking: seatsBooked.some((seatBooked) => seatBooked.id === seat.id),
    }));

    const response: GetDetailTheaterResponse = {
      theater: {
        id: theater.id,
        cinemaId: theater.cinemaId,
        name: theater.name,
        rows: theater.rows,
        columns: theater.columns,
        total_seats: theater.totalSeats,
        total_seat_maintain: theater.totalSeatMaintain,
      },
      seats: seatResponse.map((seat) => ({
        id: seat.id,
        row: seat.row,
        column: seat.column,
        name: seat.name,
        type: seat.type,
        is_maintain: seat.is_maintain,
        is_center: seat.is_center,
        is_booking: seat.is_booking,
      })),
    };

    return response;
  }

  // delete theater
  async deleteTheater(id: number, user: PayloadJwt) {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);

    const theater = await this.prismaService.theater.findFirst({
      where: {
        id,
        cinemaId: cinema.id,
      },
    });

    if (!theater) {
      throw new NotFoundException('Theater not found');
    }

    const hasSchedule = await this.checkTheaterExistsSchedule(theater.id);

    if (hasSchedule) {
      throw new BadRequestException('Theater has schedule');
    }

    return await this.prismaService.theater.update({
      where: {
        id,
      },
      data: {
        isDeleted: true,
      },
    });
  }

  // update theater
  async updateTheater(
    id: number,
    updateTheaterRequest: UpdateTheaterRequest,
    user: PayloadJwt,
  ) {
    await this.cinemaService.getCinemaByManagerId(user.id);

    const theater = await this.prismaService.theater.findFirst({
      where: {
        id,
      },
    });

    if (!theater) {
      throw new NotFoundException('Theater not found');
    }

    // update theater
    await this.prismaService.theater.update({
      where: {
        id,
      },
      data: {
        name: updateTheaterRequest.name,
        rows: updateTheaterRequest.rows,
        columns: updateTheaterRequest.cols,
        totalSeats: updateTheaterRequest.total_seats,
        totalSeatMaintain: updateTheaterRequest.total_seat_maintain,
      },
    });

    // delete seats to update all
    await this.seatService.deleteSeatInTheater(id);
    await this.seatService.createSeat(id, updateTheaterRequest.seats);

    return true;
  }

  // check theater exists
  async checkTheaterExists(name: string, cinemaId: number) {
    const theater = await this.prismaService.theater.findFirst({
      where: {
        name,
        cinemaId,
      },
      select: {
        id: true,
      },
    });

    return theater;
  }

  async checkTheaterExistsWithId(id: number) {
    const theater = await this.prismaService.theater.findFirst({
      where: {
        id,
      },
      select: {
        id: true,
      },
    });

    return theater;
  }

  // check if theater exist schedule
  async checkTheaterExistsSchedule(theaterId: number): Promise<boolean> {
    const schedule = await this.prismaService.schedule.findFirst({
      where: {
        theaterId,
        isDelete: false,
        releaseDateTime: {
          gte: new Date(),
        },
      },
    });

    return !!schedule;
  }
}
