import { Controller } from '@nestjs/common';
import { MovieParticipantService } from './movie_participant.service';

@Controller('movie-participant')
export class MovieParticipantController {
  constructor(
    private readonly movieParticipantService: MovieParticipantService,
  ) {}
}
