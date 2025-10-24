import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { Public } from 'src/common/decorators/auth/public.auth';
import { GetUser } from 'src/common/decorators/auth/get-user.decorator';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { SnackCinemaService } from '../snack_cinema/snack_cinema.service';
import { SearchService } from './search.service';
import { GetSearchRequest } from './dto/get-search.request';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @ApiOperation({ summary: 'Get list snack' })
  @ApiOkResponse({ description: 'Get success' })
  @ApiBadRequestResponse({ description: 'Bad request' })
  @Public()
  @Get('/')
  async getSearch(@Query() query: GetSearchRequest) {
    return await this.searchService.getSearch(query);
  }
}
