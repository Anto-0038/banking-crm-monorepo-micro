import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { TransaksiService } from './transaksi.service';

@Controller('transaksi')
export class TransaksiController {
  constructor(private readonly transaksiService: TransaksiService) {}

  // 1. USE CASE: Cek Saldo
  @Get('cek-saldo/:norek')
  async handleCekSaldo(@Param('norek', ParseIntPipe) norek: number) {
    const hasil = await this.transaksiService.cekSaldo(norek);
    return {
      norek: String(hasil.norek).padStart(5, '0'),
      nama: hasil.nama,
      saldo: Number(hasil.saldo),
    };
  }

  // 2. USE CASE: Setor Tunai
  @Post('setor')
  async handleSetorTunai(@Body() body: { norek: number; jumlah: number }) {
    const hasil = await this.transaksiService.setorTunai(
      body.norek,
      body.jumlah,
    );
    const infoAkun = await this.transaksiService.cekSaldo(body.norek);
    return {
      norek: String(body.norek).padStart(5, '0'),
      nama: infoAkun.nama,
      nominalSetor: body.jumlah,
      totalSaldo: hasil.saldoTerbaru,
    };
  }

  // 3. USE CASE: Tarik Tunai
  @Post('tarik')
  async handleTarikTunai(@Body() body: { norek: number; jumlah: number }) {
    const hasil = await this.transaksiService.tarikTunai(
      body.norek,
      body.jumlah,
    );
    const infoAkun = await this.transaksiService.cekSaldo(body.norek);
    return {
      norek: String(body.norek).padStart(5, '0'),
      nama: infoAkun.nama,
      nominalTarik: body.jumlah,
      sisaSaldo: hasil.saldoTerbaru,
    };
  }

  // 4. USE CASE: Transfer Antar Rekening
  @Post('transfer')
  async handleTransfer(
    @Body()
    body: {
      norekPengirim: number;
      norekTujuan: number;
      jumlah: number;
    },
  ) {
    const hasil = await this.transaksiService.transfer(
      body.norekPengirim,
      body.norekTujuan,
      body.jumlah,
    );
    const sekarang = new Date();
    const waktuFormatted =
      sekarang.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }) +
      ' ' +
      sekarang.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });
    return {
      norekPengirim: String(body.norekPengirim).padStart(5, '0'),
      namaPengirim: hasil.namaPengirim,
      norekTujuan: String(body.norekTujuan).padStart(5, '0'),
      namaTujuan: hasil.namaTujuan,
      nominalTransfer: body.jumlah,
      waktu: waktuFormatted,
      sisaSaldoPengirim: hasil.sisaSaldoPengirim,
    };
  }

  // 6. code berikut adalah gerbang masuk dari slice --> USE CASE: Pembayaran Tagihan Telepon, dengan mencocokan endpoint /bayar-telepon
  @Post('bayar-telepon')
  //dekorator @Body() ini berfungsi membongkar paket JSON||data
  async handleBayarTelepon(@Body() body: { norek: number; noTelp: string }) {
    //9. Baris inilah yang bertugas menerima dan menangkap data hasil kembalian (return value) dari fungsi di lapisan service.
    //variabel hasil inilah yang menampung objek yang dikirim oleh return dari TransaksiService
    const hasil = await this.transaksiService.bayarTelepon(
      body.norek,
      body.noTelp,
    );
    const sekarang = new Date();
    const waktuFormatted =
      sekarang.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }) +
      ' ' +
      sekarang.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });

    //10. Potongan kode yang melempar data langsung ke Frontend (FE) adalah seluruh blok return { ... };
    return {
      norekPengirim: String(body.norek).padStart(5, '0'),
      namaPengirim: hasil.namaPengirim,
      norekTujuan: body.noTelp,
      namaTujuan: hasil.namaTujuan,
      nominalTransfer: hasil.nominalTransfer,
      waktu: waktuFormatted,
      sisaSaldoPengirim: hasil.sisaSaldoPengirim,
    };
  }
}
