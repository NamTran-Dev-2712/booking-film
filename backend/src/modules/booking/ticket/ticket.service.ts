import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { MovieType, Prisma, SeatType } from '@prisma/client';
import {
  GetTicketResponse,
  GetTicketStatisticResponse,
  TicketResponse,
} from './dto/get-ticket.response';
import { GetTicketRequest } from './dto/get-ticket.request';
import { CreateTicketRequest } from './dto/create-ticket.request';
import { UpdateTicketRequest } from './dto/update-ticket.request';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { CinemaService } from '../cinema/cinema.service';
import { CinemaResponse } from '../cinema/dto/get-cinema.response';

@Injectable()
export class TicketService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly cinemaService: CinemaService,
  ) {}

  private toTicketResponse = (t: any): TicketResponse => {
    const price =
      typeof t.price?.toNumber === 'function'
        ? t.price.toNumber()
        : Number(t.price);

    return {
      id: t.id,
      name: t.name,
      seatType: t.seatType,
      movieType: t.movieType,
      price,
      status: t.status,
      cinemaId: t.cinemaId,
      cinema: t.cinema
        ? {
            id: t.cinema.id,
            name: t.cinema.name,
          }
        : undefined,
    };
  };

  async getTickets(
    query: GetTicketRequest,
    user: PayloadJwt,
  ): Promise<GetTicketResponse> {
    let { page = 1, limit = 20, search, seatType, movieType, cinemaId } = query;
    // sanitize input
    page = Math.max(1, Number(page) || 1);
    limit = Math.max(1, Number(limit) || 20);
    let cinema;

    if (cinemaId) {
      cinema = await this.cinemaService.getCinemaById(cinemaId);
    } else if (user?.id) {
      cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    }

    if (!cinema) {
      throw new BadRequestException('Cinema not found for given criteria');
    }
    // where condition
    const where: Prisma.TicketWhereInput = {
      AND: [
        seatType ? { seatType } : undefined,
        movieType ? { movieType } : undefined,
        cinema ? { cinemaId: cinema.id } : undefined,
        search
          ? {
              OR: [{ name: { contains: search, mode: 'insensitive' } }],
            }
          : undefined,
        { NOT: { status: 'DELETED' } },
      ].filter(Boolean) as Prisma.TicketWhereInput[],
    };

    const [tickets, total] = await Promise.all([
      this.prismaService.ticket.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          seatType: true,
          movieType: true,
          price: true,
          status: true,
          cinemaId: true,
          cinema: { select: { id: true, name: true } },
        },
      }),
      this.prismaService.ticket.count({ where }),
    ]);

    return {
      tickets: tickets.map(this.toTicketResponse),
      total,
      page,
      limit,
    };
  }

  async getTicketById(id: number): Promise<TicketResponse> {
    const ticket = await this.prismaService.ticket.findUnique({
      where: { id, NOT: { status: 'DELETED' } },
      select: {
        id: true,
        name: true,
        seatType: true,
        movieType: true,
        status: true,
        price: true,
        cinemaId: true,
        cinema: { select: { id: true, name: true } },
      },
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with id ${id} not found`);
    }

    return this.toTicketResponse(ticket);
  }

  async createTicket(
    dto: CreateTicketRequest,
    user: PayloadJwt,
  ): Promise<TicketResponse> {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    if (!cinema) {
      throw new BadRequestException(`Cinema not found`);
    }
    // check name
    if (
      await this.isTicketCombinationExist(
        dto.name,
        dto.movieType,
        dto.seatType,
        cinema.id,
      )
    ) {
      throw new BadRequestException(
        'Ticket with same name already exists in this cinema',
      );
    }
    const created = await this.prismaService.ticket.create({
      data: {
        name: dto.name,
        seatType: dto.seatType,
        movieType: dto.movieType,
        price: new Prisma.Decimal(dto.price),
        cinemaId: cinema.id,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        name: true,
        seatType: true,
        movieType: true,
        price: true,
        cinemaId: true,
        cinema: { select: { id: true, name: true } },
      },
    });

    return this.toTicketResponse(created);
  }

  async updateTicket(
    id: number,
    dto: UpdateTicketRequest,
    user: PayloadJwt,
  ): Promise<TicketResponse> {
    const current = await this.prismaService.ticket.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        seatType: true,
        movieType: true,
        cinemaId: true,
      },
    });
    if (!current) throw new NotFoundException(`Ticket ${id} not found`);

    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    if (!cinema) {
      throw new BadRequestException(`Cinema not found`);
    }
    if (cinema.id !== current.cinemaId) {
      throw new BadRequestException(`Cinema not match`);
    }

    if (
      dto.name &&
      dto.movieType &&
      dto.seatType &&
      (await this.isTicketCombinationExist(
        dto.name,
        dto.movieType,
        dto.seatType,
        current.cinemaId,
        id,
      ))
    ) {
      throw new BadRequestException(
        'Ticket with same name already exists in this cinema',
      );
    }

    const data: Prisma.TicketUpdateInput = {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.seatType !== undefined && { seatType: dto.seatType }),
      ...(dto.movieType !== undefined && { movieType: dto.movieType }),
      ...(dto.price !== undefined && { price: new Prisma.Decimal(dto.price) }),
      ...(dto.status !== undefined && { status: dto.status }),
    };

    const updated = await this.prismaService.ticket.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        seatType: true,
        movieType: true,
        price: true,
        status: true,
        cinemaId: true,
        cinema: { select: { id: true, name: true } },
      },
    });

    return this.toTicketResponse(updated);
  }

  async deleteTicket(id: number, user: PayloadJwt): Promise<TicketResponse> {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    if (!cinema) {
      throw new BadRequestException('Cinema not found for given criteria');
    }

    const ticket = await this.prismaService.ticket.findFirst({
      where: {
        id,
        cinemaId: cinema.id,
      },
    });

    if (!ticket) {
      throw new NotFoundException('Theater not found');
    }

    return this.toTicketResponse(
      await this.prismaService.ticket.update({
        where: {
          id,
        },
        data: {
          status: 'DELETED',
        },
      }),
    );
  }

  async getTicketStatistic(
    user: PayloadJwt,
  ): Promise<GetTicketStatisticResponse> {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    if (!cinema) {
      throw new BadRequestException('Cinema not found for given criteria');
    }
    const [totalTicket, increaseInMonth] = await Promise.all([
      this.prismaService.ticket.count(),
      this.prismaService.ticket.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
      }),
    ]);

    return {
      total_ticket: totalTicket,
      increase_in_month: increaseInMonth,
    };
  }

  async isTicketCombinationExist(
    name: string,
    movieType: MovieType,
    seatType: SeatType,
    cinemaId: number,
    excludeId?: number,
  ): Promise<boolean> {
    const found = await this.prismaService.ticket.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        movieType,
        seatType,
        cinemaId,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    return !!found;
  }
}
