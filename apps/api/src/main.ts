import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { requestLoggingMiddleware } from './common/middleware/request-logging.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  const port = config.getOrThrow<number>('PORT');
  const corsOrigin = config.getOrThrow<string>('CORS_ORIGIN');

  // API prefix
  app.setGlobalPrefix('api/v1');

  // Security headers
  app.use(helmet());

  // CORS configuration
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  // Global request validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.use(requestLoggingMiddleware);

app.useGlobalFilters(new HttpExceptionFilter());

app.enableCors({
  origin: corsOrigin,
  credentials: true,
  exposedHeaders: ['x-request-id'],
});

  // Graceful shutdown
  app.enableShutdownHooks();

  // Swagger documentation
  if (config.get<string>('NODE_ENV') !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('ChopBeta API')
      .setDescription(
        'Food ordering, payment and delivery platform',
      )
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(
      app,
      swaggerConfig,
    );

    SwaggerModule.setup('api/docs', app, document);

    logger.log(`Swagger: http://localhost:${port}/api/docs`);
  }

  // Start the application
  await app.listen(port, '0.0.0.0');

  logger.log(`ChopBeta API running on port ${port}`);
}

void bootstrap();