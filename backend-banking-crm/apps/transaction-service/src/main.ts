import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { TransactionServiceModule } from './transaction-service.module';
// 1. Ambil baris import ini dari file monolith lama (apps/backend-banking-crm/src/main.ts)
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  // 2. Buat aplikasi microservice dengan konfigurasi TCP internal
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    TransactionServiceModule,
    {
      transport: Transport.TCP,
      options: {
        host: '127.0.0.1',
        port: 8001, // Port TCP khusus obrolan internal transaksi
      },
    },
  );

  // 3. Salin blok kode ValidationPipe ini dari file monolith lama Anda
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.listen();
  console.log(
    '🚀 Microservice Transaksi + Validasi DTO berjalan via TCP di port 8001',
  );
}
bootstrap();
