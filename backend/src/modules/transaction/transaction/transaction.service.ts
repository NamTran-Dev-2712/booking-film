import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { CreateTransactionRequest } from './dto/create-transaction.request';
import { MovieType, Prisma, TransactionStatus } from '@prisma/client';
import { generateOrderCode } from 'src/common/helpers/genarate-order-code';
import { MovieService } from 'src/modules/content/movie/movie.service';
import { SeatService } from 'src/modules/booking/seat/seat.service';
import {
  GetListTransactionResponse,
  TransactionDetail,
  TransactionResponse,
  TransactionStatisticResponse,
} from './dto/transaction.response';
import QRCode from 'qrcode';
import { UpdateTransactionRequest } from './dto/update-transaction.request';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { GetTransactionRequestDto } from './dto/get-transaction.request';
import { CinemaService } from 'src/modules/booking/cinema/cinema.service';
@Injectable()
export class TransactionService {
  constructor(
    private readonly prismaServie: PrismaService,
    private readonly movieService: MovieService,
    private readonly seatService: SeatService,
    private readonly cinemaService: CinemaService,
  ) {}

  private toTransactionResponse(s: any): TransactionResponse {
    const toNum = (v: any): number => {
      if (v == null) return 0;
      if (typeof v === 'number') return v;
      if (typeof v === 'bigint') return Number(v);
      if (typeof v === 'object' && typeof v.toNumber === 'function')
        return v.toNumber();
      const n = Number(v);
      return Number.isNaN(n) ? 0 : n;
    };

    return {
      id: s.id,
      orderCode: String(s.orderCode),
      movie: {
        movieTitle: s?.movieSnapshot?.titleVi ?? '',
        thumbnail: s?.movieSnapshot?.thumbnail ?? '',
      },
      schedule: {
        scheduleDate: s?.schedule?.dateVn ?? '',
        scheduleAt: s?.schedule?.releaseDateTime ?? null,
      },
      cinema: {
        name: s?.schedule?.cinema?.name ?? '',
        province: s?.schedule?.cinema?.province ?? '',
        ward: s?.schedule?.cinema?.ward ?? '',
        addressDetail: s?.schedule?.cinema?.addressDetail ?? '',
      },
      theaterName: s?.schedule?.theater?.name ?? '',
      totalTicket: s?.totalTicket ?? 0,
      totalPrice: toNum(s?.totalPrice),
      status: s?.status,
      createdAt: s?.createdAt,
      updatedAt: s?.updatedAt,
    };
  }

  private toTransactionDetail(s: any): TransactionDetail {
    const toNum = (v: any): number => {
      if (v == null) return 0;
      if (typeof v === 'number') return v;
      if (typeof v === 'bigint') return Number(v);
      if (typeof v === 'object' && typeof v.toNumber === 'function')
        return v.toNumber(); // Prisma Decimal
      const n = Number(v);
      return Number.isNaN(n) ? 0 : n;
    };

    return {
      id: s.id,
      orderCode: String(s.orderCode),
      movie: {
        movieTitle: s.movieSnapshot?.titleVi ?? '',
        thumbnail: s.movieSnapshot?.thumbnail ?? '',
      },
      schedule: {
        scheduleDate: s.schedule?.dateVn ?? '',
        scheduleAt: s.schedule?.releaseDateTime ?? null,
      },
      cinema: {
        name: s.schedule?.cinema?.name ?? '',
        province: s.schedule?.cinema?.province ?? '',
        ward: s.schedule?.cinema?.ward ?? '',
        addressDetail: s.schedule?.cinema?.addressDetail ?? '',
      },
      theaterName: s.schedule?.theater?.name ?? '',
      totalTicket: s.totalTicket ?? 0,
      totalPrice: toNum(s.totalPrice),
      status: s.status,
      tickets: (s.tickets ?? []).map((t: any) => ({
        id: t.id ?? 0,
        seatName: t.seat?.name ?? '',
        seatId: t.seat?.id ?? 0,
        seatType: t.seat?.type,
        movieType: t.movieType,
        price: toNum(t.price),
      })),
      snacks: (s.snacks ?? []).map((n: any) => ({
        id: n.id ?? 0,
        snackName: n.snack?.name ?? '',
        snackId: n.snackId ?? n.snack?.id ?? 0,
        thumbnail: n.snack?.thumbnail ?? '',
        quantity: n.quantity ?? 0,
        totalPrice: toNum(n.totalPrice),
      })),
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    };
  }

  async getTransacitonStatistic() {
    const [totalTransaction, increaseInMonth, totalPending, totalSucces] =
      await Promise.all([
        this.prismaServie.transaction.count(),

        this.prismaServie.transaction.count({
          where: {
            createdAt: {
              gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
            },
          },
        }),
        this.prismaServie.transaction.count({
          where: {
            status: 'PENDING',
          },
        }),
        this.prismaServie.transaction.count({
          where: {
            status: 'SUCCESS',
          },
        }),
      ]);

    const response: TransactionStatisticResponse = {
      increase_in_month: increaseInMonth,
      total_transaction: totalTransaction,
      total_pending: totalPending,
      total_succses: totalSucces,
    };
    return response;
  }

  async getTransactionCinema(
    user: PayloadJwt,
    request: GetTransactionRequestDto,
  ) {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    if (!cinema) throw new BadRequestException('Cinema not found');

    const {
      page = 1,
      limit = 10,
      status,
      start_date,
      end_date,
      search,
    } = request;

    const skip = limit * Math.max(page - 1, 0);

    const createdAtRange: { gte?: Date; lte?: Date } = {};
    if (start_date) createdAtRange.gte = new Date(start_date);
    if (end_date) {
      const end = new Date(end_date);
      end.setHours(23, 59, 59, 999);
      createdAtRange.lte = end;
    }

    const searchOR = search
      ? [
          {
            movieSnapshot: {
              titleVi: { contains: search, mode: 'insensitive' as const },
            },
          },
        ]
      : undefined;

    // where tổng hợp
    const where: any = {
      schedule: { cinemaId: cinema.id },
      ...(status ? { status } : {}),
      ...(start_date || end_date ? { createdAt: createdAtRange } : {}),
      ...(searchOR ? { OR: searchOR } : {}),
    };

    // total chính xác
    const total = await this.prismaServie.transaction.count({ where });

    // dữ liệu trang hiện tại
    const transactions = await this.prismaServie.transaction.findMany({
      where,
      take: limit,
      skip,
      orderBy: { createdAt: 'desc' },
      include: {
        movieSnapshot: true,
        schedule: {
          select: {
            dateVn: true,
            releaseDateTime: true,
            cinema: {
              select: {
                name: true,
                province: true,
                ward: true,
                addressDetail: true,
                image: true,
              },
            },
            theater: { select: { name: true } },
          },
        },
        tickets: { include: { seat: true } },
        snacks: true,
      },
    });

    const response: GetListTransactionResponse = {
      transactions: transactions.map(this.toTransactionResponse),
      limit,
      page,
      total,
    };
    return response;
  }

  async getTransactionUser(
    user: PayloadJwt,
    request: GetTransactionRequestDto,
  ) {
    if (!user.id) {
      throw new UnauthorizedException();
    }
    const { limit = 10, page } = request;
    const skip = limit * (page - 1);
    const transactions = await this.prismaServie.transaction.findMany({
      where: { userId: user.id, status: 'SUCCESS' },
      take: limit,
      skip,
      include: {
        movieSnapshot: true,
        schedule: {
          select: {
            dateVn: true,
            releaseDateTime: true,
            cinema: {
              select: {
                name: true,
                province: true,
                ward: true,
                addressDetail: true,
                image: true,
              },
            },
            theater: { select: { name: true } },
          },
        },
        tickets: { include: { seat: true } },
        snacks: true,
      },
    });

    const response: GetListTransactionResponse = {
      transactions: transactions.map(this.toTransactionResponse),
      limit,
      page,
      total: transactions.length,
    };
    return response;
  }

  async getTransactionDetailByCinema(user: PayloadJwt, orderCode: string) {
    const cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    if (!cinema) throw new BadRequestException('Cinema not found');
    const transactions = await this.prismaServie.transaction.findFirstOrThrow({
      where: {
        schedule: { cinemaId: cinema.id },
        orderCode: BigInt(orderCode),
      },
      include: {
        movieSnapshot: { select: { titleVi: true, thumbnail: true } },
        schedule: {
          select: {
            dateVn: true,
            releaseDateTime: true,
            cinema: {
              select: {
                name: true,
                province: true,
                ward: true,
                addressDetail: true,
                image: true,
              },
            },
            theater: { select: { name: true } },
          },
        },
        tickets: {
          select: {
            id: true,
            movieType: true,
            price: true,
            seat: { select: { id: true, name: true, type: true } },
          },
        },
        snacks: {
          select: {
            id: true,
            snackId: true,
            quantity: true,
            totalPrice: true,
            snack: { select: { id: true, name: true, thumbnail: true } },
          },
        },
      },
    });

    return this.toTransactionDetail(transactions);
  }

  async getTransactionDetail(user: PayloadJwt, orderCode: string) {
    if (!user.id) {
      throw new UnauthorizedException();
    }

    const transactions = await this.prismaServie.transaction.findFirstOrThrow({
      where: {
        userId: user.id,
        orderCode: BigInt(orderCode),
        status: 'SUCCESS',
      },
      include: {
        movieSnapshot: { select: { titleVi: true, thumbnail: true } },
        schedule: {
          select: {
            dateVn: true,
            releaseDateTime: true,
            cinema: {
              select: {
                name: true,
                province: true,
                ward: true,
                addressDetail: true,
                image: true,
              },
            },
            theater: { select: { name: true } },
          },
        },
        tickets: {
          select: {
            id: true,
            movieType: true,
            price: true,
            seat: { select: { id: true, name: true, type: true } },
          },
        },
        snacks: {
          select: {
            id: true,
            snackId: true,
            quantity: true,
            totalPrice: true,
            snack: { select: { id: true, name: true, thumbnail: true } },
          },
        },
      },
    });

    return this.toTransactionDetail(transactions);
  }

  async generateTicketQr(orderCode: string | bigint) {
    const tx = await this.prismaServie.transaction.findUnique({
      where: { orderCode: BigInt(orderCode) },
      include: {
        movieSnapshot: true,
        tickets: { include: { seat: true } },
      },
    });

    if (!tx) throw new NotFoundException('Transaction not found');
    if (tx.status !== TransactionStatus.SUCCESS) {
      throw new BadRequestException('Transaction not completed');
    }

    const clientUrl = new URL(process.env.CLIENT_URL!).origin;
    const ticketUrl = `${clientUrl}/manager/transactions/${orderCode}`;
    console.log(ticketUrl);

    // Tạo QR chứa URL này
    const qrPng = await QRCode.toBuffer(ticketUrl, {
      errorCorrectionLevel: 'H',
      margin: 1,
    });

    return {
      ticketUrl,
      qrPng,
    };
  }

  async createTransaction(dto: CreateTransactionRequest) {
    const orderCode = generateOrderCode();

    const snap = await this.movieService.createSnapshotMovie(dto.movieSlug);

    const ticketsWithPrice =
      dto.tickets &&
      (await Promise.all(
        dto.tickets.map(async (t) => {
          const ticket = await this.prismaServie.ticket.findUniqueOrThrow({
            where: { id: t.id },
          });
          return {
            seatId: t.seatId,
            movieType: t.movieType,
            price: ticket.price,
          };
        }),
      ));

    const snacksWithPrice =
      dto.snacks &&
      (await Promise.all(
        dto.snacks.map(async (s) => {
          const snack = await this.prismaServie.snack.findUniqueOrThrow({
            where: { id: s.snackId },
          });
          return {
            snackId: s.snackId,
            quantity: s.quantity,
            totalPrice: snack.price.mul(s.quantity),
          };
        }),
      ));

    // total price ticket
    const totalTicketPrice = ticketsWithPrice
      ? ticketsWithPrice.reduce(
          (acc, t) => acc.add(t.price),
          new Prisma.Decimal(0),
        )
      : new Prisma.Decimal(0);

    // total price snack
    const totalSnackPrice = snacksWithPrice
      ? snacksWithPrice.reduce(
          (acc, s) => acc.add(s.totalPrice),
          new Prisma.Decimal(0),
        )
      : new Prisma.Decimal(0);

    if (ticketsWithPrice) {
      const seatIds = ticketsWithPrice.map((t) => t.seatId);
      if (seatIds.length) {
        const conflicts = await this.seatService.isSeatBookedByScheduleId(
          seatIds,
          dto.scheduleId,
        );
        if (conflicts) {
          throw new BadRequestException(`Seats already booked`);
        }
      }
    }

    const data: Prisma.TransactionCreateInput = {
      orderCode: BigInt(orderCode),
      movieSnapshot: { connect: { id: snap.id } },
      user: { connect: { id: dto.userId } },
      schedule: { connect: { id: dto.scheduleId } },
      totalTicket: ticketsWithPrice?.length ?? 0,
      totalPrice: totalTicketPrice.add(totalSnackPrice),
      status: dto.status ?? TransactionStatus.PENDING,
      tickets: ticketsWithPrice
        ? {
            create: ticketsWithPrice.map((t) => ({
              seat: { connect: { id: t.seatId } },
              movieType: t.movieType as MovieType,
              price: t.price,
            })),
          }
        : undefined,
      snacks: snacksWithPrice
        ? {
            create: snacksWithPrice.map((s) => ({
              snack: { connect: { id: s.snackId } },
              quantity: s.quantity,
              totalPrice: s.totalPrice,
            })),
          }
        : undefined,
    };
    const res = await this.prismaServie.transaction.create({ data });
    return { orderCode: res.orderCode };
  }

  async updateTransactionInPlace(
    orderCode: string,
    dto: UpdateTransactionRequest,
  ) {
    const code = BigInt(orderCode);

    const current = await this.prismaServie.transaction.findUniqueOrThrow({
      where: { orderCode: code },
      select: { id: true, status: true, movieSnapshotId: true },
    });
    if (current.status !== TransactionStatus.PENDING) {
      throw new BadRequestException(
        'Transaction is not editable (must be PENDING)',
      );
    }

    const ticketsWithPrice = dto.tickets
      ? await Promise.all(
          dto.tickets.map(async (t) => {
            const ticket = await this.prismaServie.ticket.findUniqueOrThrow({
              where: { id: t.id },
            });
            return {
              seatId: t.seatId,
              movieType: t.movieType as MovieType,
              price: ticket.price,
            };
          }),
        )
      : [];

    const snacksWithPrice = dto.snacks
      ? await Promise.all(
          dto.snacks.map(async (s) => {
            const snack = await this.prismaServie.snack.findUniqueOrThrow({
              where: { id: s.snackId },
            });
            return {
              snackId: s.snackId,
              quantity: s.quantity,
              totalPrice: snack.price.mul(s.quantity),
            };
          }),
        )
      : [];

    const totalTicketPrice = ticketsWithPrice.reduce(
      (acc, t) => acc.add(t.price),
      new Prisma.Decimal(0),
    );
    const totalSnackPrice = snacksWithPrice.reduce(
      (acc, s) => acc.add(s.totalPrice),
      new Prisma.Decimal(0),
    );
    const nextTotal = totalTicketPrice.add(totalSnackPrice);

    if (ticketsWithPrice.length) {
      const seatIds = ticketsWithPrice.map((t) => t.seatId);
      const conflicts = await this.seatService.isSeatBookedByScheduleId(
        seatIds,
        dto.scheduleId,
      );
      if (conflicts) throw new BadRequestException('Seats already booked');
    }

    await this.prismaServie.$transaction(async (tx) => {
      // Xoá children cũ của chính transaction này
      await tx.transactionTicket.deleteMany({
        where: { transactionId: current.id },
      });
      await tx.transactionSnack.deleteMany({
        where: { transactionId: current.id },
      });

      // Update transaction
      await tx.transaction.update({
        where: { orderCode: code },
        data: {
          user: { connect: { id: dto.userId } },
          schedule: { connect: { id: dto.scheduleId } },
          totalTicket: ticketsWithPrice.length,
          totalPrice: nextTotal,
          tickets: ticketsWithPrice.length
            ? {
                create: ticketsWithPrice.map((t) => ({
                  seat: { connect: { id: t.seatId } },
                  movieType: t.movieType,
                  price: t.price,
                })),
              }
            : undefined,
          snacks: snacksWithPrice.length
            ? {
                create: snacksWithPrice.map((s) => ({
                  snack: { connect: { id: s.snackId } },
                  quantity: s.quantity,
                  totalPrice: s.totalPrice,
                })),
              }
            : undefined,
        },
      });
    });
    return { orderCode: code.toString() };
  }

  async getStatusTransaction(orderCode: string) {
    const transaction = await this.prismaServie.transaction.findUniqueOrThrow({
      where: { orderCode: BigInt(orderCode) },
      include: {
        movieSnapshot: { select: { titleVi: true, thumbnail: true } },
        schedule: {
          select: {
            dateVn: true,
            releaseDateTime: true,
            cinema: {
              select: {
                name: true,
                province: true,
                ward: true,
                addressDetail: true,
                image: true,
              },
            },
            theater: { select: { name: true } },
          },
        },
      },
    });

    return this.toTransactionResponse(transaction);
  }
  async checkUserTransaction(userId: number, orderCode: string) {
    return !!(await this.prismaServie.transaction.findFirst({
      where: {
        userId: userId,
        orderCode: BigInt(orderCode),
      },
    }));
  }

  async updateTransactionSuccess(orderCode: string) {
    const result = await this.prismaServie.$transaction(async (tx) => {
      const transaction = await tx.transaction.update({
        where: { orderCode: BigInt(orderCode) },
        data: { status: TransactionStatus.SUCCESS },
        select: { tickets: true, scheduleId: true },
      });

      const seatIds = transaction.tickets.map((t) => t.seatId);

      if (seatIds.length > 0) {
        await tx.seatBookedSchedule.createMany({
          data: seatIds.map((seatId) => ({
            scheduleId: transaction.scheduleId,
            seatId,
          })),
          skipDuplicates: true,
        });
      }

      // update seatbooked
      await tx.schedule.update({
        where: {
          id: transaction.scheduleId,
        },
        data: {
          totalSeatBooked: {
            increment: seatIds.length,
          },
        },
      });
    });

    return result;
  }
}
