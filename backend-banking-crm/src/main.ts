import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Mengaktifkan Fitur Validasi Input DTO Global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Mengabaikan properti data gaib yang tidak terdaftar di DTO
      transform: true, // Mengonversi tipe data request secara otomatis
    }),
  );

  // 2. Mengaktifkan Keamanan CORS agar Frontend Next.js bisa berkomunikasi
  app.enableCors({
    origin: ['http://localhost:3000'], // Port aplikasi Next.js Anda
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3001;

  await app.listen(port);
  console.log(
    `🚀 Server Backend Perbankan CRM berjalan di: http://localhost:${port}`,
  );
}
bootstrap();
