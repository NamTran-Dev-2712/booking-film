import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { throttlerConfig } from './config/throttler.config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { UserModule } from './modules/auth/user/user.module';
import { ManufacturerModule } from './modules/content/manufacturer/manufacturer.module';
import { CategoryModule } from './modules/content/category/category.module';
import { ParticipantModule } from './modules/content/participant/participant.module';
import { MovieModule } from './modules/content/movie/movie.module';
import { MovieCategoryModule } from './modules/content/movie_category/movie_category.module';
import { MovieParticipantModule } from './modules/content/movie_participant/movie_participant.module';
import { CinemaModule } from './modules/booking/cinema/cinema.module';
import { TheaterModule } from './modules/booking/theater/theater.module';
import { SeatModule } from './modules/booking/seat/seat.module';
import { TicketModule } from './modules/booking/ticket/ticket.module';
import { SnackModule } from './modules/public/snack/snack.module';
import { SnackCinemaModule } from './modules/public/snack_cinema/snack_cinema.module';
import { ScheduleModule } from './modules/booking/schedule/schedule.module';
import { TransactionModule } from './modules/transaction/transaction/transaction.module';
import { TransactionTicketModule } from './modules/transaction/transaction_ticket/transaction_ticket.module';
import { TransactionSnackModule } from './modules/transaction/transaction_snack/transaction_snack.module';
import { CloudinaryModule } from './config/cloudinary/cloudinary.module';
import { UploadModule } from './upload/upload.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './common/guards/role.guard';
import { PaymentModule } from './modules/transaction/payment/payment.module';
import { SearchModule } from './modules/public/search/search.module';
import * as path from 'path';
import {
  I18nModule,
  AcceptLanguageResolver,
  HeaderResolver,
  QueryResolver,
} from 'nestjs-i18n';
import { MessageModule } from './config/message/message.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: throttlerConfig,
      inject: [ConfigService],
    }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(process.cwd(), 'src', 'i18n'),
        watch: true,
      },
      // Các resolver để xác định ngôn ngữ từ request
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        AcceptLanguageResolver, // từ header Accept-Language
        new HeaderResolver(['x-lang', 'lang']), // từ custom header x-lang hoặc lang
      ],
    }),
    AuthModule,
    UserModule,
    ManufacturerModule,
    CategoryModule,
    ParticipantModule,
    MovieModule,
    MovieCategoryModule,
    MovieParticipantModule,
    CinemaModule,
    TheaterModule,
    SeatModule,
    TicketModule,
    SnackModule,
    SnackCinemaModule,
    ScheduleModule,
    TransactionModule,
    TransactionTicketModule,
    TransactionSnackModule,
    CloudinaryModule,
    UploadModule,
    SearchModule,
    PaymentModule,
    MessageModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
