import { Module } from '@nestjs/common';
import { MovieParticipantService } from './movie_participant.service';
import { MovieParticipantController } from './movie_participant.controller';
import { PrismaService } from 'src/common/services/database';

@Module({
  controllers: [MovieParticipantController],
  providers: [MovieParticipantService, PrismaService],
  exports: [MovieParticipantService],
})
export class MovieParticipantModule {}
