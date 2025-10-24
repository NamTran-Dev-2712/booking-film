import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ThrottlerFilter } from './common/filters/throttler.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { BigIntSerializerInterceptor } from './common/interceptors/big-int.interceptor';
// import { console } from 'inspector';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { MessageService } from './config/message/message.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = process.env.PORT ?? 3000;

  const expressApp = app.getHttpAdapter().getInstance();

  if (process.env.NODE_ENV === 'production') {
    expressApp.set('trust proxy', 1);
  }

  app.enableCors({
    allowedHeaders:
      'Content-Type, Authorization, Accept-Language, x-lang, lang',
    credentials: true,
    origin: [
      process.env.CLIENT_URL ?? 'https://zs60cv0d-5173.asse.devtunnels.ms',
      'http://localhost:5173',
    ],
    exposedHeaders: ['set-cookie'],
  });

  app.use(cookieParser());

  // global prefix
  app.setGlobalPrefix('api');

  // global interceptors
  app.useGlobalInterceptors(
    new ResponseInterceptor(),
    new BigIntSerializerInterceptor(),
  );
  // const messageService = app.get(MessageService);
  app.useGlobalFilters(
    // new HttpExceptionFilter(messageService),
    new ThrottlerFilter(),
  );
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: false,
      validationError: {
        target: false,
        value: true,
      },
    }),
  );

  // swagger
  const config = new DocumentBuilder()
    .setTitle('Booking Movie API')
    .setDescription('Booking Movie API')
    .setVersion('1.0')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documentFactory);

  app.useWebSocketAdapter(new IoAdapter(app));

  await app.listen(port);

  Logger.log(`Server is running on port ${port}`);
}

bootstrap();
