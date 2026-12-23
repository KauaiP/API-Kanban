import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  const config  = app.get(ConfigService);
  const port  = config.get<number>('PORT', 3000);

  await app.listen(port);
  console.log(`API rodando em http://localhost$:{port}`);
}
void bootstrap();
