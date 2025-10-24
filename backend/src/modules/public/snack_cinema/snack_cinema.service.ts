import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateSnackCinemaRequest } from './dto/update-status.request';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { CinemaService } from 'src/modules/booking/cinema/cinema.service';
import { SnackService } from '../snack/snack.service';
import { PrismaService } from 'src/common/services/database';

@Injectable()
export class SnackCinemaService {
  constructor(
    private readonly cinemaService: CinemaService,
    private readonly snackService: SnackService,
    private readonly prismaService: PrismaService,
  ) {}

  async updateStatus(
    id: number,
    request: UpdateSnackCinemaRequest,
    user: PayloadJwt,
  ) {
    const { status } = request;
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    if (!cinema) {
      throw new NotFoundException('Not found cinema');
    }

    const snack = await this.snackService.getSnackById(id);
    if (!snack) {
      throw new NotFoundException(`Not found snack with id ${id}`);
    }

    const updated = await this.prismaService.snackCinema.update({
      where: { cinemaId_snackId: { cinemaId: cinema.id, snackId: id } },
      data: {
        status,
      },
    });

    return updated;
  }
}
