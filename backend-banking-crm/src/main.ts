import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Mengaktifkan Fitur Validasi Input DTO Global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // 2. Mengaktifkan Keamanan CORS Terstandarisasi & Paling Longgar
  app.enableCors({
    origin: '*', // Mengizinkan semua domain (Vercel, HP, lokal) untuk mengakses API
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders:
      'Content-Type, Accept, Authorization, X-Requested-With, ngrok-skip-browser-warning',
    exposedHeaders: 'Access-Control-Allow-Origin',
    credentials: false, // Wajib false jika origin menggunakan '*' agar disetujui browser
    preflightContinue: false,
    optionsSuccessStatus: 204, // Mengembalikan status 204 No Content yang standar untuk preflight OPTIONS
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3001;

  await app.listen(port);
  console.log(
    `🚀 Server Backend Perbankan CRM berjalan di: http://localhost:${port}`,
  );
}
bootstrap();
