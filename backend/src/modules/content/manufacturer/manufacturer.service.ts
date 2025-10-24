import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { CreateManufacturerRequest } from './dto/create-manufacturer.request';
import { generateSlugWithoutId } from 'src/common/helpers/generate-slug';
import { GetManufacturerRequest } from './dto/get-manufacturer.request';
import { SortField } from 'src/common/utils/constants/filter.constant';
import {
  GetAllManufacturersResponse,
  GetManufacturerResponse,
  GetManufacturerStatisticResponse,
  ManufacturerResponse,
} from './dto/get-manufacturer.response';
import { Prisma } from '@prisma/client';
import { UpdateManufacturerRequest } from './dto/update-manufacturer.request';

@Injectable()
export class ManufacturerService {
  constructor(private readonly prismaService: PrismaService) {}

  // create manufacturer
  async createManufacturer(
    createManufacturerRequest: CreateManufacturerRequest,
  ) {
    // check if manufacturer exists
    const isManufacturerExists = await this.isManufacturerExists(
      createManufacturerRequest.name,
    );
    if (isManufacturerExists) {
      throw new HttpException(
        'Manufacturer already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    // generate slug
    const slug = await generateSlugWithoutId(createManufacturerRequest.name);

    const isSlugExists = await this.isSlugExists(slug);

    if (isSlugExists) {
      throw new HttpException(
        'Name ' +
          createManufacturerRequest.name +
          ' already exists, or slug ' +
          slug +
          ' already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    // create manufacturer
    return await this.prismaService.manufacturer.create({
      data: {
        name: createManufacturerRequest.name,
        slug: slug,
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });
  }

  // get manufacturers
  async getManufacturers(query: GetManufacturerRequest) {
    const { page, limit, search, sort } = query;

    const condition: Prisma.ManufacturerWhereInput = {
      name: search
        ? {
            contains: search,
            mode: 'insensitive',
          }
        : undefined,
      isDeleted: false,
    };

    const [manufacturers, total] = await Promise.all([
      this.prismaService.manufacturer.findMany({
        // search
        where: {
          ...condition,
        },

        // sort
        orderBy: {
          ...(!sort || sort === SortField.ALL
            ? {
                id: 'asc',
              }
            : { createdAt: sort === SortField.NEWEST ? 'desc' : 'asc' }),
        },

        // pagination
        skip: (page - 1) * limit,
        take: limit,

        // get fields
        select: {
          id: true,
          name: true,
          createdAt: true,
          updatedAt: true,
        },
      }),

      // count
      this.prismaService.manufacturer.count({
        where: {
          ...condition,
        },
      }),
    ]);

    const manufacturersResponse: ManufacturerResponse[] = manufacturers.map(
      (manufacturer) => ({
        id: manufacturer.id,
        name: manufacturer.name,
        created_at: manufacturer.createdAt,
        updated_at: manufacturer.updatedAt,
      }),
    );

    const response: GetManufacturerResponse = {
      manufacturers: manufacturersResponse,
      total,
      page,
      limit,
    };

    return response;
  }

  // get all manufacturers
  async getAllManufacturers() {
    const manufacturers = await this.prismaService.manufacturer.findMany({
      where: {
        isDeleted: false,
      },
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const manufacturersResponse: ManufacturerResponse[] = manufacturers.map(
      (manufacturer) => ({
        id: manufacturer.id,
        name: manufacturer.name,
        created_at: manufacturer.createdAt,
        updated_at: manufacturer.updatedAt,
      }),
    );

    const response: GetAllManufacturersResponse = {
      manufacturers: manufacturersResponse,
      total: manufacturers.length,
    };

    return response;
  }

  // get manufacturer statistic
  async getManufacturerStatistic() {
    const [total, increaseInMonth] = await Promise.all([
      this.prismaService.manufacturer.count({
        where: {
          isDeleted: false,
        },
      }),
      this.prismaService.manufacturer.count({
        where: {
          isDeleted: false,
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
      }),
    ]);

    const response: GetManufacturerStatisticResponse = {
      total,
      increase_in_month: increaseInMonth,
    };

    return response;
  }

  // update manufacturer
  async updateManufacturer(
    id: number,
    updateManufacturerRequest: UpdateManufacturerRequest,
  ) {
    // check if manufacturer exists (except itself)
    const isManufacturerExists = await this.isManufacturerExists(
      updateManufacturerRequest.name,
      id,
    );
    if (isManufacturerExists) {
      throw new HttpException(
        'Manufacturer already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    // generate slug
    const slug = await generateSlugWithoutId(updateManufacturerRequest.name);

    const isSlugExists = await this.isSlugExists(slug, id);
    if (isSlugExists) {
      throw new HttpException(
        'Name ' +
          updateManufacturerRequest.name +
          ' already exists, or slug ' +
          slug +
          ' already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.prismaService.manufacturer.update({
      where: {
        id: id,
      },
      data: {
        name: updateManufacturerRequest.name,
        slug: slug,
      },
    });
  }

  // check if manufacturer exists
  async isManufacturerExists(name: string, id?: number) {
    const manufacturer = await this.prismaService.manufacturer.findFirst({
      where: {
        name: name,
        ...(id && { id: { not: id } }),
      },
      select: {
        id: true,
      },
    });

    return manufacturer !== null;
  }

  // check slug exists
  async isSlugExists(slug: string, id?: number) {
    const manufacturer = await this.prismaService.manufacturer.findFirst({
      where: {
        slug: slug,
        ...(id && { id: { not: id } }),
      },
      select: {
        id: true,
      },
    });

    return manufacturer !== null;
  }

  // delete manufacturer
  async deleteManufacturer(id: number) {
    return await this.prismaService.manufacturer.update({
      where: {
        id: id,
      },
      data: {
        slug: 'deleted-' + id,
        isDeleted: true,
      },
    });
  }
}
