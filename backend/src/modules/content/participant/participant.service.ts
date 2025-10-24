import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/services/database';
import { CreateParticipantRequest } from './dto/create-participant.request';
import { UploadService } from 'src/upload/upload.service';
import { UPLOAD_FOLDER } from 'src/common/utils/constants/upload.constant';
import {
  generateSlug,
  generateSlugWithoutId,
} from 'src/common/helpers/generate-slug';
import {
  GetParticipantRequest,
  GetParticipantStatisticRequest,
} from './dto/get-participant.request';
import { Prisma } from '@prisma/client';
import { SortField } from 'src/common/utils/constants/filter.constant';
import {
  GetCountryResponse,
  GetDetailParticipantResponse,
  GetParticipantResponse,
  GetParticipantStatisticResponse,
  ParticipantResponse,
} from './dto/get-participant.response';
import { UpdateParticipantRequest } from './dto/update-participant.request';
import { CountryResponse } from '../movie/dto/get-movie.response';

@Injectable()
export class ParticipantService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  // create participant
  async createParticipant(request: CreateParticipantRequest, avatar?: File) {
    // upload avatar
    let avatarData = avatar
      ? await this.uploadService.uploadAvatarInFolder(
          avatar,
          UPLOAD_FOLDER.PARTICIPANTS,
        )
      : null;

    let slug = await generateSlugWithoutId(request.name);

    const slugExist = await this.isSlugExist(slug);

    if (slugExist && slugExist.type === request.type) {
      throw new HttpException('Slug already exists', HttpStatus.BAD_REQUEST);
    }

    if (slugExist && slugExist.type !== request.type) {
      slug = await generateSlug(request.name);
    }

    //   create participant
    const participant = await this.prismaService.participant.create({
      data: {
        name: request.name,
        slug: slug,
        type: request.type,
        ...(request.biography && { biography: request.biography }),
        ...(request.birthday ? { birthday: new Date(request.birthday) } : {}),
        ...(request.country_code && { countryCode: request.country_code }),
        ...(request.country && { country: request.country }),
        ...(request.height && { height: Number(request.height) }),
        avatar: avatarData ? avatarData.secure_url : null,
        publicId: avatarData ? avatarData.public_id : null,
      },
    });
    return participant;
  }

  // get participants
  async getParticipants(request: GetParticipantRequest) {
    const {
      type,
      page,
      limit,
      search,
      sort,
      min_height,
      max_height,
      min_age,
      max_age,
      country_code,
    } = request;

    // Age filter (convert age to birthday range)
    let birthdayFilter: Prisma.DateTimeFilter | undefined;
    if (min_age || max_age) {
      const today = new Date();

      let minBirthday: Date | undefined;
      let maxBirthday: Date | undefined;

      // min_age
      if (min_age !== undefined) {
        minBirthday = new Date(today);
        minBirthday.setFullYear(today.getFullYear() - min_age);
      }

      // max_age
      if (max_age !== undefined) {
        maxBirthday = new Date(today);
        maxBirthday.setFullYear(today.getFullYear() - max_age);
      }

      birthdayFilter = {
        ...(minBirthday && { lte: minBirthday }), // <= minBirthday
        ...(maxBirthday && { gte: maxBirthday }), // >= maxBirthday
      };
    }

    // Height filter
    let heightFilter: Prisma.IntFilter | undefined;
    if (min_height !== undefined || max_height !== undefined) {
      heightFilter = {
        ...(min_height !== undefined && { gte: min_height }),
        ...(max_height !== undefined && { lte: max_height }),
      };
    }

    // Country filter
    let countryFilter: Prisma.StringFilter | undefined;
    if (country_code !== undefined) {
      countryFilter = {
        equals: country_code,
      };
    }

    const searchCondition: Prisma.ParticipantWhereInput | undefined =
      search && search.trim()
        ? {
            OR: [
              {
                name: { contains: search, mode: Prisma.QueryMode.insensitive },
              },
              // {
              //   biography: {
              //     contains: search,
              //     mode: Prisma.QueryMode.insensitive,
              //   },
              // },
            ],
          }
        : undefined;

    const condition: Prisma.ParticipantWhereInput = {
      type,
      ...(searchCondition || {}),
      ...(countryFilter ? { countryCode: countryFilter } : {}),
      ...(heightFilter ? { height: heightFilter } : {}),
      ...(birthdayFilter ? { birthday: birthdayFilter } : {}),
      isDeleted: false,
    };

    // Query
    const [participants, total] = await Promise.all([
      this.prismaService.participant.findMany({
        where: condition,
        orderBy: {
          ...(!sort || sort === SortField.ALL
            ? { id: 'asc' }
            : { createdAt: sort === SortField.NEWEST ? 'desc' : 'asc' }),
        },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          slug: true,
          name: true,
          biography: true,
          avatar: true,
          countryCode: true,
          country: true,
          height: true,
          birthday: true,
        },
      }),
      this.prismaService.participant.count({
        where: condition,
      }),
    ]);

    const participantResponse: ParticipantResponse[] = participants.map(
      (participant) => {
        return {
          id: participant.id,
          name: participant.name,
          biography: participant.biography,
          slug: participant.slug,
          height: participant.height,
          country_code: participant.countryCode,
          country: participant.country,
          avatar: participant.avatar,
          birthday: participant.birthday,
        };
      },
    );

    const response: GetParticipantResponse = {
      participants: participantResponse,
      total,
      page,
      limit,
    };

    return response;
  }

  async getParticipantCountries() {
    const countries = await this.prismaService.participant.findMany({
      where: {
        isDeleted: false,
        country: { not: null },
      },
      distinct: ['country', 'countryCode'],
      select: {
        country: true,
        countryCode: true,
      },
      orderBy: { country: 'asc' },
    });

    const countriesResponse: CountryResponse[] = countries.map((c) => {
      return {
        country: c.country,
        country_code: c.countryCode,
      };
    });

    const response: GetCountryResponse = {
      countries: countriesResponse,
      total: countriesResponse.length,
    };
    return response;
  }

  // get participant by id
  async getParticipantById(id: number) {
    const participant = await this.prismaService.participant.findUnique({
      where: {
        id,
        isDeleted: false,
      },
    });

    if (!participant) {
      throw new HttpException('Participant not found', HttpStatus.NOT_FOUND);
    }

    const response: GetDetailParticipantResponse = {
      id: participant.id,
      name: participant.name,
      slug: participant.slug,
      biography: participant.biography,
      height: participant.height,
      country_code: participant.countryCode,
      country: participant.country,
      avatar: participant.avatar,
      birthday: participant.birthday,
    };

    return response;
  }

  // get participant by slug
  async getParticipantBySlug(slug: string) {
    const participant = await this.prismaService.participant.findUnique({
      where: {
        slug,
        isDeleted: false,
      },
    });

    if (!participant) {
      throw new HttpException('Participant not found', HttpStatus.NOT_FOUND);
    }

    const response: GetDetailParticipantResponse = {
      id: participant.id,
      name: participant.name,
      slug: participant.slug,
      biography: participant.biography,
      height: participant.height,
      country_code: participant.countryCode,
      country: participant.country,
      avatar: participant.avatar,
      birthday: participant.birthday,
    };

    return response;
  }

  // get participant statistic
  async getParticipantStatistic(
    getParticipantStatisticRequest: GetParticipantStatisticRequest,
  ) {
    const { type } = getParticipantStatisticRequest;

    const condition: Prisma.ParticipantWhereInput = {
      type,
      isDeleted: false,
    };

    const [
      totalParticipant,
      increaseInMonth,
      totalCountry,
      averageAge,
      averageHeight,
    ] = await this.prismaService.$transaction([
      // get total participant
      this.prismaService.participant.count({
        where: condition,
      }),

      // get increase in month
      this.prismaService.participant.count({
        where: {
          ...condition,
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
      }),

      // get total country
      this.prismaService.participant.findMany({
        where: condition,
        distinct: ['countryCode'],
        select: {
          id: true,
        },
      }),

      // get average age
      this.prismaService.$queryRaw<{ avg_age: number }[]>`
          SELECT AVG(EXTRACT(YEAR FROM AGE(NOW(), "birthday"))) as avg_age
          FROM "content"."participants"
          WHERE type = ${type}::"content"."ParticipantType" AND "birthday" IS NOT NULL
        `,

      // get average height
      this.prismaService.participant.aggregate({
        where: condition,
        _avg: {
          height: true,
        },
      }),
    ]);

    const response: GetParticipantStatisticResponse = {
      total_participant: totalParticipant,
      increase_in_month: increaseInMonth,
      total_country: totalCountry.length,
      average_age: averageAge[0].avg_age,
      average_height: averageHeight._avg.height || 0,
    };

    return response;
  }

  // update participant
  async updateParticipant(
    id: number,
    updateParticipantRequest: UpdateParticipantRequest,
    avatar?: File,
  ) {
    const participant = await this.prismaService.participant.findUnique({
      where: {
        id,
        isDeleted: false,
      },
    });

    if (!participant) {
      throw new HttpException('Participant not found', HttpStatus.NOT_FOUND);
    }

    participant.name = updateParticipantRequest.name;

    if (participant.name !== updateParticipantRequest.name) {
      const slug = updateParticipantRequest.name
        ? generateSlugWithoutId(updateParticipantRequest.name)
        : undefined;

      // check slug exist
      if (slug !== undefined) {
        const isSlugExist = await this.isSlugExist(slug, id);
        if (isSlugExist) {
          throw new HttpException('Slug already exist', HttpStatus.BAD_REQUEST);
        }
      }

      participant.slug = slug || participant.slug;
    }

    participant.biography =
      updateParticipantRequest.biography || participant.biography;
    participant.height = updateParticipantRequest.height || participant.height;
    participant.countryCode =
      updateParticipantRequest.country_code || participant.countryCode;
    participant.country =
      updateParticipantRequest.country || participant.country;
    participant.birthday = updateParticipantRequest.birthday
      ? new Date(updateParticipantRequest.birthday)
      : participant.birthday;

    // check avatar exist
    if (avatar) {
      // delete old avatar
      if (participant.publicId) {
        await this.uploadService.deleteImage(participant.publicId);
      }

      const avatarUrl = await this.uploadService.uploadAvatarInFolder(
        avatar,
        UPLOAD_FOLDER.PARTICIPANTS,
      );
      participant.avatar = avatarUrl.secure_url;
      participant.publicId = avatarUrl.public_id;
    }

    await this.prismaService.participant.update({
      where: {
        id,
      },
      data: participant,
    });

    return participant;
  }

  // delete participant
  async deleteParticipant(id: number): Promise<void> {
    await this.prismaService.participant.update({
      where: {
        id,
      },
      data: {
        isDeleted: true,
        slug: 'deleted-' + id,
      },
    });
  }

  // check slug exist
  async isSlugExist(slug: string, id?: number) {
    return await this.prismaService.participant.findFirst({
      where: {
        slug,
        ...(id && { id: { not: Number(id) } }),
      },
      select: {
        id: true,
        type: true,
      },
    });
  }
}
