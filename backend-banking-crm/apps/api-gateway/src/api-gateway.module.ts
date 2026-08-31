// apps/api-gateway/src/api-gateway.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
// 🟢 1. Impor ClientsModule dan Transport untuk Microservices
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TransaksiGatewayController } from './transaksi-gateway.controller';

//2. membuka peta modul saat saklar menyala dari main
@Module({
  //Membuka dan membaca file .env di root luar. Tanpa baris ini, backend tidak akan bisa membaca rahasia string process.env.DATABASE_URL pada baris berikutnya.
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    //Membuka koneksi awal ke database PostgreSQL/Supabase. Meskipun array entities: [] kosong, mesin TypeORM global harus tetap menyala di Gateway agar transaksi token database dari microservice internal bisa melewatinya
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [],
      synchronize: false,
    }),
    //Membuat koneksi proxy internal bernama TRANSAKSI_SERVICE yang mengunci target ke IP 127.0.0.1 dan port internal 8001. Tanpa pendaftaran di module ini, file transaksi-gateway.controller.ts akan error karena tidak punya alat pengirim sinyal client.send()
    ClientsModule.register([
      {
        name: 'TRANSAKSI_SERVICE', // Nama token Kunci untuk di-Inject nanti
        transport: Transport.TCP,
        options: {
          host: '127.0.0.1',
          port: 8001, // Mengarah ke port microservice transaksi Anda
        },
      },
    ]),
  ],
  //3. Mendaftarkan file resepsionis HTTP Anda. Baris inilah yang membuat main.ts tahu bahwa ada rute /api/transaksi yang siap menerima ketukan dari Next.js Frontend
  controllers: [TransaksiGatewayController],
  providers: [],
})
export class ApiGatewayModule {}
