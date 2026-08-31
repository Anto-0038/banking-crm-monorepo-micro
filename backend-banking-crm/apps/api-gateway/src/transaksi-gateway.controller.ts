import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Inject,
} from '@nestjs/common';
//4. ini adalah jantung utama dari API Gateway Anda. Tugas utamanya adalah mendefinisikan alamat pintu masuk bagi Frontend dan menyiapkan alat "walkie-talkie" untuk mengoper data ke dalam sistem internal
import { ClientProxy } from '@nestjs/microservices';
import { timeout } from 'rxjs/operators';
// Impor semua kelas DTO dari shared library di folder libs
import {
  CekSaldoDto,
  TransaksiTunaiDto,
  TransferDto,
  BayarTeleponDto,
} from '@app/shared-dtos';

//decorator ini otomatis membangun jalan masuk bernama http://localhost:3001/api/transaksi. Setiap kali Next.js Frontend menembak alamat tersebut, NestJS akan langsung mengarahkan datanya ke dalam kelas TransaksiGatewayController ini
@Controller('transaksi')
export class TransaksiGatewayController {
  // Suntikkan (Inject) koneksi jembatan yang kita daftarkan di module tadi
  constructor(
    @Inject('TRANSAKSI_SERVICE') private readonly client: ClientProxy,
  ) {}

  // USE CASE HTTP: Cek Saldo
  @Get('cek-saldo/:norek')
  handleCekSaldo(@Param('norek', ParseIntPipe) norek: number) {
    // 🟢 Oper bola data ke microservice dan tunggu respons balik (.send)
    //5. Variabel this.client yang sudah mengunci koordinat port 8001 tersebut akan langsung mengubah data { norek } menjadi paket sinyal TCP, lalu menembakkannya secara instan ke jendela PowerShell kedua (transaction-service) untuk dieksekusi ke database Supabase
    //11. Baris kode return this.client.send(...) adalah sebuah perintah dua arah (gabungan antara mengoper data dan langsung mengembalikan hasilnya ke Frontend)
    return this.client.send({ cmd: 'cek_saldo' }, { norek });
  }

  // USE CASE HTTP: Setor Tunai
  @Post('setor')
  handleSetorTunai(@Body() dto: TransaksiTunaiDto) {
    return this.client.send({ cmd: 'setor_tunai' }, dto);
  }

  // USE CASE HTTP: Tarik Tunai
  @Post('tarik')
  handleTarikTunai(@Body() dto: TransaksiTunaiDto) {
    return this.client.send({ cmd: 'tarik_tunai' }, dto);
  }

  // USE CASE HTTP: Transfer Antar Rekening
  @Post('transfer')
  handleTransfer(
    @Body()
    dto: TransferDto,
  ) {
    return this.client.send({ cmd: 'transfer_antar_rekening' }, dto);
  }

  // USE CASE HTTP: Bayar Telepon
  @Post('bayar-telepon')
  handleBayarTelepon(@Body() dto: BayarTeleponDto) {
    return this.client.send({ cmd: 'bayar_tagihan_telepon' }, dto);
  }
}
