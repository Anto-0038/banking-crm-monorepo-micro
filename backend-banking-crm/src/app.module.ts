import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransaksiModule } from './transaksi/transaksi.module';

@Module({
  imports: [
    // 1. Membaca file .env secara global
    ConfigModule.forRoot({ isGlobal: true }),

    // 2. Konfigurasi koneksi database dinamis (Lokal / Supabase Cloud)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>('DATABASE_URL');

        // JIKA menggunakan Supabase Cloud via DATABASE_URL
        if (databaseUrl) {
          return {
            type: 'postgres',
            url: databaseUrl,
            autoLoadEntities: true,
            synchronize: false,
            // Konfigurasi SSL ekstra ketat untuk menembus proteksi Node.js TLS
            ssl: true,
            extra: {
              ssl: {
                rejectUnauthorized: false, // Mengizinkan sertifikat Supabase
              },
            },
          };
        }

        // FALLBACK: PostgreSQL Lokal
        return {
          type: 'postgres',
          host: configService.get<string>('DB_HOST', 'localhost'),
          port: configService.get<number>('DB_PORT', 5432),
          username: configService.get<string>('DB_USERNAME', 'postgres'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_DATABASE'),
          autoLoadEntities: true,
          synchronize: false,
        };
      },
    }),

    TransaksiModule,
  ],
})
export class AppModule {}
