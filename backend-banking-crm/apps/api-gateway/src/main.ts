// apps/api-gateway/src/main.ts
import { NestFactory } from '@nestjs/core';
import { ApiGatewayModule } from './api-gateway.module'; // Pastikan mengarah ke ApiGatewayModule Anda
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  // 1. Baris ini yang membuka gerbang HTTP Rest API untuk domain luar/Frontend
  // yang memicu (trigger) file module (api-gateway.module.ts) untuk bekerja secara total
  // Baris tersebut adalah "tombol saklar" utama untuk menyalakan seluruh sistem backend
  const app = await NestFactory.create(ApiGatewayModule);

  // Baris ini yang menangkap prefix URL dari Next.js (http://localhost:3001/api/...)
  app.setGlobalPrefix('api');

  // Mengaktifkan Fitur Validasi Input DTO Global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Mengaktifkan Keamanan CORS Terstandarisasi dari Monolith Lama
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders:
      'Content-Type, Accept, Authorization, X-Requested-With, ngrok-skip-browser-warning',
    exposedHeaders: 'Access-Control-Allow-Origin',
    credentials: false,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // Membaca port secara dinamis dari file .env (Jika PORT tidak ada di .env, otomatis ke 3001)
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3002;

  //Baris ini yang mendengarkan request dari Next.js secara real-time
  await app.listen(port);
  console.log(
    `🚀 Server API Gateway Monorepo berjalan di: http://localhost:${port}`,
  );
}
bootstrap();
