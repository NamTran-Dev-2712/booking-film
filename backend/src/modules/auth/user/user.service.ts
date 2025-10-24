import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  RegisterGoogleRequest,
  RegisterRequest,
} from 'src/auth/dto/register.request';
import { comparePassword, hashPassword } from 'src/common/libs/bcrypt';
import { PrismaService } from 'src/common/services/database';
import { UploadService } from 'src/upload/upload.service';
import { UpdateAvatar, UpdateUserRequest } from './dto/update.user';
import { downloadImage } from 'src/config/download-img.config';
import { Role } from 'src/common/utils/constants/role.constant';
import { RegisterResponse } from 'src/auth/dto/register.response';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { Status } from 'src/common/utils/constants/status.constant';
import { GetUserRequest } from './dto/get-user.request';
import { Prisma } from '@prisma/client';
import {
  GetUserResponse,
  GetUserStatisticResponse,
  UserResponse,
} from './dto/get-user.respose';
import { UpdatePasswordRequest } from './dto/update-password.request';

@Injectable()
export class UserService {
  constructor(
    private prismaService: PrismaService,
    private uploadService: UploadService,
  ) {}

  async getUser(query: GetUserRequest) {
    const { limit, page, max_age, min_age, role, search, sex, status } = query;

    let birthdayFilter: Prisma.DateTimeFilter | undefined;
    if (min_age || max_age) {
      const today = new Date();
      let minBirthday: Date | undefined;
      let maxBirthday: Date | undefined;
      if (min_age !== undefined) {
        minBirthday = new Date(today);
        minBirthday.setFullYear(today.getFullYear() - min_age);
      }
      if (max_age !== undefined) {
        maxBirthday = new Date(today);
        maxBirthday.setFullYear(today.getFullYear() - max_age);
      }
      birthdayFilter = {
        ...(minBirthday && { lte: minBirthday }),
        ...(maxBirthday && { gte: maxBirthday }),
      };
    }

    let searchFilter: Prisma.UserWhereInput | undefined;
    if (search) {
      searchFilter = {
        OR: [
          {
            fullName: { contains: search, mode: Prisma.QueryMode.insensitive },
          },
          { email: { contains: search, mode: Prisma.QueryMode.insensitive } },
          { phone: { contains: search, mode: Prisma.QueryMode.insensitive } },
        ],
      };
    }

    const condition: Prisma.UserWhereInput = {
      ...(searchFilter || {}),
      ...(status ? { status } : { status: { not: 'DELETED' } }),
      ...(birthdayFilter ? { birthday: birthdayFilter } : {}),
      ...(role ? { role } : { role: { not: 'ADMIN' } }),
      ...(sex && { sex }),
    };

    const [users, total] = await Promise.all([
      this.prismaService.user.findMany({
        where: condition,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          fullName: true,
          birthday: true,
          phone: true,
          avatar: true,
          email: true,
          role: true,
          sex: true,
          status: true,
        },
      }),
      this.prismaService.user.count({ where: condition }),
    ]);

    const userResponse: UserResponse[] = users.map((user) => ({
      id: user.id,
      full_name: user.fullName,
      avatar: user.avatar,
      birthday: user.birthday,
      phone: user.phone,
      email: user.email,
      sex: user.sex,
      role: user.role,
      status: user.status,
    }));

    const getUserResponse: GetUserResponse = {
      limit,
      page,
      total,
      users: userResponse,
    };

    return getUserResponse;
  }

  async getUnassignedManagers() {
    const managers = await this.prismaService.user.findMany({
      where: { role: 'MANAGER', status: 'ACTIVE', cinemas: { none: {} } },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        avatar: true,
      },
      orderBy: { fullName: 'asc' },
    });

    const userResponse: UserResponse[] = managers.map((user) => ({
      id: user.id,
      full_name: user.fullName,
      avatar: user.avatar,
      phone: user.phone,
      email: user.email,
      role: user.role,
    }));

    const getUserResponse: GetUserResponse = {
      limit: 0,
      page: 1,
      total: managers.length,
      users: userResponse,
    };

    return getUserResponse;
  }

  async getUserStatistic() {
    const condition: Prisma.UserWhereInput = {
      status: { not: 'DELETED' },
      role: { not: 'ADMIN' },
    };

    const [
      totalUserAndManager,
      increaseInMonth,
      increaseUserInMonth,
      totalManager,
      totalUser,
      averageAge,
    ] = await this.prismaService.$transaction([
      this.prismaService.user.count({ where: condition }),
      this.prismaService.user.count({
        where: {
          ...condition,
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
      }),
      this.prismaService.user.count({
        where: {
          ...condition,
          role: 'USER',
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
      }),
      this.prismaService.user.count({
        where: { ...condition, role: { equals: 'USER' } },
      }),
      this.prismaService.user.count({
        where: { ...condition, role: { equals: 'MANAGER' } },
      }),
      this.prismaService.$queryRaw<{ avg_age: number }[]>`
        SELECT AVG(EXTRACT(YEAR FROM AGE(NOW(), "birthday"))) AS avg_age
        FROM "auth"."users"
        WHERE "birthday" IS NOT NULL
          AND role != 'ADMIN'
      `,
    ]);

    const response: GetUserStatisticResponse = {
      total_user_manager: totalUserAndManager,
      total_manager: totalManager,
      total_user: totalUser,
      increase_all_in_month: increaseInMonth,
      increase_user_in_month: increaseUserInMonth,
      average_age: averageAge[0].avg_age,
    };

    return response;
  }

  async create(registerRequest: RegisterRequest, avatar: File) {
    const user = await this.register(registerRequest, avatar);
    const response: RegisterResponse = { id: user.id, email: user.email };
    return response;
  }

  async register(registerRequest: RegisterRequest, avatar: File) {
    const { email, phone } = registerRequest;

    if (await this.isEmailExists(email)) {
      throw new BadRequestException({
        i18nKey: 'DUPLICATE',
        resourceKey: 'email',
      });
    }

    if (await this.isPhoneExists(phone)) {
      throw new BadRequestException({
        i18nKey: 'DUPLICATE',
        resourceKey: 'phone',
      });
    }

    const avatarUrl = avatar
      ? await this.uploadService.uploadNewAvatar(avatar)
      : null;

    const hashedPassword = await hashPassword(registerRequest.password);
    const user = await this.prismaService.user.create({
      data: {
        fullName: registerRequest.full_name,
        email: registerRequest.email,
        phone: registerRequest.phone,
        birthday: new Date(registerRequest.birthday),
        sex: registerRequest.sex,
        password: hashedPassword,
        avatar: avatarUrl ? avatarUrl.secure_url : null,
        publicId: avatarUrl ? avatarUrl.public_id : null,
        role: registerRequest.role ? registerRequest.role : Role.USER,
      },
      omit: { password: true },
    });

    return user;
  }

  async update(
    id: number,
    updateRequest: UpdateUserRequest,
    avatar: File,
    payloadJwt: PayloadJwt,
  ) {
    if (payloadJwt.role !== Role.ADMIN && id !== payloadJwt.id) {
      throw new ForbiddenException({ i18nKey: 'FORBIDDEN' });
    }

    const user = await this.getUserById(id);
    if (!user) {
      throw new NotFoundException({
        i18nKey: 'NOT_FOUND',
        resourceKey: 'user',
      });
    }

    if (updateRequest.phone) {
      const idUserPhone = await this.isPhoneExists(updateRequest.phone, id);
      if (idUserPhone) {
        throw new BadRequestException({
          i18nKey: 'DUPLICATE',
          resourceKey: 'phone',
        });
      }
    }

    const avatarUrl = avatar
      ? await this.uploadService.uploadNewAvatar(avatar)
      : null;

    const userUpdate = await this.prismaService.user.update({
      where: { id },
      data: {
        fullName: updateRequest.full_name,
        phone: updateRequest.phone,
        birthday: updateRequest.birthday
          ? new Date(updateRequest.birthday)
          : undefined,
        sex: updateRequest.sex,
        avatar: avatarUrl ? avatarUrl.secure_url : undefined,
        publicId: avatarUrl ? avatarUrl.public_id : undefined,
        role: updateRequest.role ? updateRequest.role : undefined,
        status: updateRequest.status ? updateRequest.status : undefined,
      },
      omit: { password: true },
    });

    return userUpdate;
  }

  async delete(id: number) {
    const user = await this.getUserById(id);
    if (!user) {
      throw new NotFoundException({
        i18nKey: 'NOT_FOUND',
        resourceKey: 'user',
      });
    }

    const userUpdate = await this.prismaService.user.update({
      where: { id },
      data: { status: Status.DELETED },
      omit: { password: true },
    });

    return userUpdate;
  }

  async resetPassword(userId: number, newPassword: string) {
    const hashedPassword = await hashPassword(newPassword);

    const updatedUser = await this.prismaService.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        reset_token: null,
        reset_token_expiry: null,
      },
      omit: { password: true },
    });

    return updatedUser;
  }

  async registerGoogle(registerGoogleRequest: RegisterGoogleRequest) {
    const { email, avatarUrl } = registerGoogleRequest;

    if (await this.isEmailExists(email)) {
      throw new BadRequestException({
        i18nKey: 'DUPLICATE',
        resourceKey: 'email',
      });
    }

    const imageBuffer = await downloadImage(avatarUrl || '');
    const avatar = await this.uploadService.updateAvatarBuffer(imageBuffer);

    const user = await this.prismaService.user.create({
      data: {
        fullName: registerGoogleRequest.full_name,
        email: registerGoogleRequest.email,
        avatar: avatar ? avatar.secure_url : null,
        publicId: avatar ? avatar.public_id : null,
        role: 'USER',
      },
    });

    return user;
  }

  async updateAvatar(user: UpdateAvatar) {
    const { userId, avatarUrl } = user;
    if (!avatarUrl) return null;
    const imageBuffer = await downloadImage(avatarUrl);
    const avatar = await this.uploadService.updateAvatarBuffer(imageBuffer);
    return await this.prismaService.user.update({
      where: { id: userId },
      data: {
        avatar: avatar ? avatar.secure_url : null,
        publicId: avatar ? avatar.public_id : null,
      },
    });
  }

  async updateAvatarForUser(id: number, avatar: File) {
    if (!avatar) {
      throw new BadRequestException({
        i18nKey: 'REQUIRED',
        resourceKey: 'avatar',
      });
    }

    const user = await this.prismaService.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException({
        i18nKey: 'NOT_FOUND',
        resourceKey: 'user',
      });
    }

    if (user.avatar && user.publicId) {
      await this.uploadService.deleteImage(user.publicId);
    }

    const avatarUrl = await this.uploadService.uploadNewAvatar(avatar);

    return await this.prismaService.user.update({
      where: { id },
      data: { avatar: avatarUrl.secure_url, publicId: avatarUrl.public_id },
    });
  }

  async updatePassword(id: number, req: UpdatePasswordRequest) {
    const { old_password, new_password } = req;

    const user = await this.prismaService.user.findUnique({
      where: { id },
      select: { password: true },
    });

    if (!user) {
      throw new NotFoundException({
        i18nKey: 'NOT_FOUND',
        resourceKey: 'user',
      });
    }

    if (!user.password) {
      user.password = await hashPassword(new_password);
      await this.prismaService.user.update({
        where: { id },
        data: { password: user.password },
      });
      return { message: 'OK' };
    }

    const checkPasswordValid = await comparePassword(
      old_password || '',
      user.password,
    );
    if (!checkPasswordValid) {
      throw new BadRequestException({
        i18nKey: 'validation.invalid_old_password',
      });
    }

    user.password = await hashPassword(new_password);
    await this.prismaService.user.update({
      where: { id },
      data: { password: user.password },
    });

    return { message: 'OK' };
  }

  async getUserByEmail(email: string) {
    return await this.prismaService.user.findUnique({ where: { email } });
  }

  async getUserById(id: number) {
    const user = await this.prismaService.user.findUnique({
      where: { id, status: { not: 'DELETED' } },
    });
    if (!user) {
      throw new HttpException(
        { i18nKey: 'NOT_FOUND', resourceKey: 'user' },
        HttpStatus.NOT_FOUND,
      );
    }

    const response: UserResponse = {
      id: user.id,
      full_name: user.fullName,
      avatar: user.avatar,
      email: user.email,
      phone: user.phone,
      role: user.role,
      sex: user.sex,
      status: user.status,
      birthday: user.birthday,
    };
    return response;
  }

  async getUserByResetToken(token: string) {
    const user = await this.prismaService.user.findFirst({
      where: { reset_token: token, reset_token_expiry: { gt: new Date() } },
    });
    if (user) return user;
    throw new HttpException(
      { i18nKey: 'NOT_FOUND', resourceKey: 'user' },
      HttpStatus.NOT_FOUND,
    );
  }

  async updateResetToken(email: string, token: string, expiry: Date) {
    return await this.prismaService.user.update({
      where: { email },
      data: { reset_token: token, reset_token_expiry: expiry },
    });
  }

  async isEmailExists(email: string, excludeId?: number) {
    const user = await this.prismaService.user.findUnique({
      where: { email },
      select: { id: true },
    });
    return user && user.id !== excludeId;
  }

  async isPhoneExists(phone: string, excludeId?: number) {
    const user = await this.prismaService.user.findUnique({
      where: { phone },
      select: { id: true },
    });
    return user && user.id !== excludeId ? user.id : null;
  }
}
