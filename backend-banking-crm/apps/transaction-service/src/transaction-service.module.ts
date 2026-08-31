// apps/transaction-service/src/transaction-service.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransaksiModule } from './transaksi/transaksi.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true, // Otomatis memuat entity MasterBank & TransaksiNasabah [19/08/2026]
      synchronize: false,
    }),
    // 🟢 2. Masukkan ke dalam array imports
    TransaksiModule,
  ],
  controllers: [],
  providers: [],
})
export class TransactionServiceModule {}
