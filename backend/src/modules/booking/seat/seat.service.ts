import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { Seat } from '../theater/dto/create-theater.request';

@Injectable()
export class SeatService {
  constructor(private readonly prismaService: PrismaService) {}

  async getSeatsByTheaterId(theaterId: number) {
    const seats = await this.prismaService.seat.findMany({
      where: {
        theaterId,
      },
    });

    return seats;
  }

  async getSeatsByScheduleId(scheduleId: number, theaterId: number) {
    const seats = await this.prismaService.seat.findMany({
      where: {
        seatBookedSchedules: { some: { scheduleId: scheduleId } },
        theaterId,
      },
      select: {
        id: true,
      },
    });

    return seats;
  }

  async getTotalSeatByTheaterId(theaterId: number) {
    const seats = await this.prismaService.seat.count({
      where: {
        theaterId,
        isMaintain: false,
      },
    });

    return seats;
  }

  async createSeat(theaterId: number, seats: Seat[]) {
    const seat = await this.prismaService.seat.createMany({
      data: seats.map((seat) => ({
        theaterId: theaterId,
        row: seat.row,
        column: seat.col,
        name: seat.name,
        type: seat.seat_type,
        isCenter: seat.is_center,
        isMaintain: seat.is_maintain ? seat.is_maintain : false,
      })),
    });

    return seat;
  }

  async isSeatBookedByScheduleId(listSeatId: number[], scheduleId: number) {
    const seat = await this.prismaService.seatBookedSchedule.findMany({
      where: {
        seatId: { in: listSeatId },
        scheduleId: scheduleId,
      },
      select: { seatId: true },
    });
    return seat.length > 0;
  }

  async deleteSeatInTheater(theaterId: number) {
    const seats = await this.prismaService.seat.findMany({
      where: { theaterId },
    });

    for (const seat of seats) {
      const existsSchedule = await this.checkSeatExistsSchedule(seat.id);
      if (existsSchedule) {
        throw new BadRequestException(
          `Seat ${seat.name} is assigned to a schedule from today onward, cannot delete`,
        );
      }
    }

    await this.prismaService.seat.deleteMany({
      where: { theaterId },
    });
  }

  // check  seat if schedule exists
  async checkSeatExistsSchedule(seatId: number): Promise<boolean> {
    const now = new Date();

    const seatSchedule = await this.prismaService.seatBookedSchedule.findFirst({
      where: {
        seatId,
        schedule: {
          isDelete: false,
          releaseDateTime: {
            gte: now,
          },
        },
      },
      include: {
        schedule: true,
      },
    });

    return !!seatSchedule;
  }
}
