import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GetSnackRequest } from './dto/get-snack.request';
import { Prisma, SnackStatus } from '@prisma/client';
import {
  GetSnackResponse,
  GetSnackStatisticResponse,
  SnackResponse,
} from './dto/get-snack.response';
import { PrismaService } from 'src/common/services/database';
import { CreateSnackRequest } from './dto/create-snack.request';
import { UpdateSnackRequest } from './dto/update-snack.request';
import { UploadService } from 'src/upload/upload.service';
import { UPLOAD_FOLDER } from 'src/common/utils/constants/upload.constant';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { CinemaService } from 'src/modules/booking/cinema/cinema.service';

@Injectable()
export class SnackService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly cinemaService: CinemaService,
    private readonly uploadService: UploadService,
  ) {}

  private toSnackResponse(s: any): SnackResponse {
    return {
      id: s.id,
      name: s.name,
      thumbnail: s.thumbnail,
      public_id: s.publicId ?? null,
      description: s.description ?? null,
      price: Number(s.price),
      type: s.type,
    };
  }

  async getSnacks(query: GetSnackRequest): Promise<GetSnackResponse> {
    let {
      page = 1,
      limit = 20,
      search,
      min_price,
      max_price,
      type,
      orderBy = 'latest',
    } = query;

    // sanitize input
    page = Math.max(1, Number(page) || 1);

    const minPriceNum = min_price !== undefined ? Number(min_price) : undefined;
    const maxPriceNum = max_price !== undefined ? Number(max_price) : undefined;

    // where condition
    const where: Prisma.SnackWhereInput = {
      AND: [
        { isDeleted: { not: true } },
        type ? { type } : undefined,
        search
          ? { name: { contains: search, mode: 'insensitive' } }
          : undefined,
        minPriceNum || maxPriceNum
          ? {
              price: {
                ...(minPriceNum
                  ? { gte: new Prisma.Decimal(minPriceNum) }
                  : {}),
                ...(maxPriceNum
                  ? { lte: new Prisma.Decimal(maxPriceNum) }
                  : {}),
              },
            }
          : undefined,
      ].filter(Boolean) as Prisma.SnackWhereInput[],
    };

    // orderBy mapping
    let order: Prisma.SnackOrderByWithRelationInput;
    switch (orderBy) {
      case 'oldest':
        order = { createdAt: 'asc' };
        break;
      case 'price_asc':
        order = { price: 'asc' };
        break;
      case 'price_desc':
        order = { price: 'desc' };
        break;
      case 'latest':
      default:
        order = { createdAt: 'desc' };
        break;
    }

    const [snacks, total] = await Promise.all([
      this.prismaService.snack.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: order,
        select: {
          id: true,
          name: true,
          thumbnail: true,
          publicId: true,
          description: true,
          price: true,
          type: true,
          createdAt: true,
        },
      }),
      this.prismaService.snack.count({ where }),
    ]);

    const snackResponse: SnackResponse[] = snacks.map(this.toSnackResponse);

    return {
      snacks: snackResponse,
      total,
      page,
      limit,
    };
  }

  async getSnacksByCinemaId(query: GetSnackRequest, user: PayloadJwt) {
    let { limit, page, max_price, min_price, search, status, type, cinemaId } =
      query;

    let cinema;
    if (cinemaId) {
      cinema = await this.cinemaService.getCinemaById(cinemaId);
    }
    if (!cinema && user?.id) {
      cinema = await this.cinemaService.getCinemaByManagerId(user.id);
    }
    if (!cinema) {
      throw new NotFoundException({
        i18nKey: 'NOT_FOUND',
        resourceKey: 'cinema',
      });
    }

    page = Math.max(1, Number(page) || 1);
    const perPage = Math.max(1, Number(limit) || 20);

    // 3) Chuẩn hoá bộ lọc giá
    const hasMin = min_price != null && !Number.isNaN(Number(min_price));
    const hasMax = max_price != null && !Number.isNaN(Number(max_price));
    let minP = hasMin ? Number(min_price) : undefined;
    let maxP = hasMax ? Number(max_price) : undefined;
    if (minP !== undefined && maxP !== undefined && minP > maxP) {
      [minP, maxP] = [maxP, minP];
    }

    // 4) (Tuỳ chọn) map status sang enum để tránh sai chính tả
    const statusFilter = status as SnackStatus | undefined;

    // 5) Điều kiện where: bắt buộc thuộc cinema này + filter status của SnackCinema
    const where: Prisma.SnackWhereInput = {
      isDeleted: false,
      cinemas: {
        some: {
          cinemaId: cinema.id,
          ...(statusFilter && statusFilter !== SnackStatus.DELETED
            ? { status: statusFilter }
            : { status: { not: SnackStatus.DELETED } }),
        },
      },
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
      ...(type ? { type } : {}),
      ...(minP !== undefined || maxP !== undefined
        ? {
            price: {
              ...(minP !== undefined ? { gte: new Prisma.Decimal(minP) } : {}),
              ...(maxP !== undefined ? { lte: new Prisma.Decimal(maxP) } : {}),
            },
          }
        : {}),
    };

    // 6) Query + phân trang
    const [snacks, total] = await Promise.all([
      this.prismaService.snack.findMany({
        where,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: { id: 'asc' },
        select: {
          id: true,
          name: true,
          thumbnail: true,
          publicId: true,
          description: true,
          price: true,
          type: true,
          createdAt: true,
          cinemas: {
            where: { cinemaId: cinema.id },
            select: { status: true },
          },
        },
      }),
      this.prismaService.snack.count({ where }),
    ]);

    const snackResponse: SnackResponse[] = snacks.map((s) => ({
      id: s.id,
      name: s.name,
      thumbnail: s.thumbnail,
      public_id: s.publicId,
      description: s.description,
      price: Number(s.price),
      type: s.type,
      createdAt: s.createdAt,
      status: s.cinemas[0]?.status ?? null,
    }));

    return {
      snacks: snackResponse,
      total,
      page,
      limit: perPage,
    };
  }

  async getSnackById(id: number): Promise<SnackResponse> {
    const snack = await this.prismaService.snack.findUnique({
      where: { id, isDeleted: { not: true } },
      select: {
        id: true,
        name: true,
        thumbnail: true,
        publicId: true,
        description: true,
        price: true,
        type: true,
        createdAt: true,
      },
    });

    if (!snack) {
      throw new NotFoundException(`Snack with id ${id} not found`);
    }

    return this.toSnackResponse(snack);
  }

  async createSnack(
    dto: CreateSnackRequest,
    thumbnail: File,
  ): Promise<SnackResponse> {
    if (await this.isSnackNameExist(dto.name)) {
      throw new BadRequestException('Snack name already exists');
    }

    // 1) Upload ảnh trước (ngoài DB)
    const image = await this.uploadService.uploadAvatarInFolder(
      thumbnail,
      UPLOAD_FOLDER.SNACKS,
    );

    try {
      const result = await this.prismaService.$transaction(async (tx) => {
        // 2) Tạo snack
        const created = await tx.snack.create({
          data: {
            name: dto.name,
            thumbnail: image.secure_url,
            publicId: image.public_id,
            description: dto.description ?? null,
            price: new Prisma.Decimal(dto.price),
            type: dto.type,
          },
          select: {
            id: true,
            name: true,
            thumbnail: true,
            publicId: true,
            description: true,
            price: true,
            type: true,
          },
        });

        // 3) Lấy toàn bộ cinema
        const cinemas = await tx.cinema.findMany({
          select: { id: true },
        });

        // 4) Gán snack vào tất cả cinema
        if (cinemas.length > 0) {
          await tx.snackCinema.createMany({
            data: cinemas.map((c) => ({
              cinemaId: c.id,
              snackId: created.id,
              status: SnackStatus.ACTIVE,
            })),
            skipDuplicates: true,
          });
        }

        return created;
      });

      return this.toSnackResponse(result);
    } catch (e) {
      // 5) Cleanup ảnh nếu transaction fail
      if (image?.public_id) {
        await this.uploadService.deleteImage(image.public_id).catch(() => {});
      }
      throw e;
    }
  }

  async updateSnack(
    id: number,
    dto: UpdateSnackRequest,
    thumbnail?: File,
  ): Promise<SnackResponse> {
    const current = await this.prismaService.snack.findUnique({
      where: { id },
      select: { id: true, publicId: true, thumbnail: true },
    });
    if (!current) throw new NotFoundException(`Snack ${id} not found`);

    if (await this.isSnackNameExist(dto.name, id)) {
      throw new BadRequestException('Snack name already exists');
    }
    let uploaded;
    if (thumbnail) {
      uploaded = await this.uploadService.uploadAvatarInFolder(
        thumbnail,
        UPLOAD_FOLDER.SNACKS,
      );
    }

    const data: Prisma.SnackUpdateInput = {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.price !== undefined && { price: new Prisma.Decimal(dto.price) }),
      ...(dto.type !== undefined && { type: dto.type }),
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
    const updated = await this.prismaService.snack.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        thumbnail: true,
        publicId: true,
        description: true,
        price: true,
        type: true,
        createdAt: true,
      },
    });
    return this.toSnackResponse(updated);
  }

  async deleteSnack(id: number) {
    const { count } = await this.prismaService.snack.updateMany({
      where: {
        id,
        isDeleted: false,
        cinemas: { none: { status: SnackStatus.ACTIVE } },
      },
      data: { isDeleted: true },
    });

    // if success
    if (count === 1) {
      const updated = await this.prismaService.snack.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          isDeleted: true,
          thumbnail: true,
          publicId: true,
          description: true,
          price: true,
          type: true,
        },
      });
      return this.toSnackResponse(updated);
    }

    // if error
    const exists = await this.prismaService.snack.findUnique({
      where: { id },
      select: { id: true, isDeleted: true },
    });

    if (!exists) {
      throw new NotFoundException('Snack not found');
    }

    if (exists.isDeleted) {
      throw new BadRequestException('Snack đã được xóa trước đó');
    }

    const activeAt = await this.prismaService.snackCinema.findMany({
      where: { snackId: id, status: SnackStatus.ACTIVE },
      select: { cinema: { select: { id: true, name: true } } },
    });

    const list = activeAt
      .map((a) => `${a.cinema.name} (#${a.cinema.id})`)
      .join(', ');
    throw new BadRequestException(
      list && list.length
        ? `Snack đang được kích hoạt tại: ${list}. Vui lòng INACTIVE trước khi xóa.`
        : 'Snack đang được kích hoạt tại ít nhất một rạp. Vui lòng INACTIVE trước khi xóa.',
    );
  }

  // get snack statistic
  async getSnackStatistic() {
    const [totalSnack, increaseInMonth, totalPopcorn, totalDrink, totalCombo] =
      await Promise.all([
        this.prismaService.snack.count(),

        this.prismaService.snack.count({
          where: {
            createdAt: {
              gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
            },
          },
        }),

        this.prismaService.snack.count({
          where: {
            type: 'POPCORN',
          },
        }),

        this.prismaService.snack.count({
          where: {
            type: 'DRINK',
          },
        }),

        this.prismaService.snack.count({
          where: {
            type: 'COMBO',
          },
        }),
      ]);

    const response: GetSnackStatisticResponse = {
      increase_in_month: increaseInMonth,
      total_combo: totalCombo,
      total_drink: totalDrink,
      total_popcorn: totalPopcorn,
      total_snack: totalSnack,
    };
    return response;
  }

  async isSnackNameExist(name: string, excludeId?: number): Promise<boolean> {
    const found = await this.prismaService.snack.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' }, // so sánh không phân biệt hoa/thường
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });

    return !!found;
  }
}
