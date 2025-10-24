import { Injectable } from '@nestjs/common';
import { ParticipantType } from '@prisma/client';
import { PrismaService } from 'src/common/services/database';

@Injectable()
export class MovieParticipantService {
  constructor(private readonly prismaService: PrismaService) {}

  async createParticipantOfMovie(
    movieId: number,
    participantIds: number[],
    type: ParticipantType,
  ) {
    await this.prismaService.movieParticipant.createMany({
      data: participantIds.map((participantId) => {
        return {
          movieId,
          participantId,
          role: type,
        };
      }),
    });
  }

  async deleteParticipantOfMovie(movieId: number) {
    await this.prismaService.movieParticipant.deleteMany({
      where: {
        movieId,
      },
    });
  }
}
