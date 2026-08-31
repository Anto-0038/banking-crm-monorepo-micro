// apps/transaction-service/src/transaksi/transaksi.controller.ts
import { Controller } from '@nestjs/common';
// 1. Impor decorator khusus microservices bawaan NestJS [21/08/2026]
import { MessagePattern, Payload } from '@nestjs/microservices';
import { TransaksiService } from './transaksi.service';
import {
  CekSaldoDto,
  TransaksiTunaiDto,
  TransferDto,
  BayarTeleponDto,
} from '@app/shared-dtos';

@Controller() // 🟢 Route string ('transaksi') dikosongkan karena dialihkan ke rute internal TCP
export class TransaksiController {
  constructor(private readonly transaksiService: TransaksiService) {}

  // 6. jika dari gateway Anda mengirim { cmd: 'cek_saldo' }, maka potongan kode ini yang langsung menyala --> USE CASE: Cek Saldo via TCP
  @MessagePattern({ cmd: 'cek_saldo' })
  async handleCekSaldo(@Payload() data: CekSaldoDto) {
    // 7. Setelah menangkap data, fungsi ini langsung meneruskan (melempar) tugas ke file berikutnya, yaitu transaksi.service.ts
    //Baris ini menunggu sampai 'return akun' di service selesai dieksekusi. Begitu data 'akun' tiba, data tersebut langsung disimpan ke dalam variabel 'hasil'.
    const hasil = await this.transaksiService.cekSaldo(data.norek);
    // 10. SEKETIKA BARIS DI BAWAH INI LANGSUNG TERPICU DAN MENYALA! Variabel 'hasil' yang tadinya berupa data mentah database dibongkar dan diformat ulang menjadi data siap pakai untuk dikirim ke API Gateway.
    return {
      norek: String(hasil.norek).padStart(5, '0'),
      nama: hasil.nama,
      saldo: Number(hasil.saldo),
    };
  }

  // USE CASE: Setor Tunai via TCP
  @MessagePattern({ cmd: 'setor_tunai' })
  async handleSetorTunai(@Payload() body: TransaksiTunaiDto) {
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

  // USE CASE: Tarik Tunai via TCP
  @MessagePattern({ cmd: 'tarik_tunai' })
  async handleTarikTunai(@Payload() body: TransaksiTunaiDto) {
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

  // USE CASE: Transfer Antar Rekening via TCP
  @MessagePattern({ cmd: 'transfer_antar_rekening' })
  async handleTransfer(
    @Payload()
    body: TransferDto,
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

  // USE CASE: Pembayaran Tagihan Telepon via TCP
  @MessagePattern({ cmd: 'bayar_tagihan_telepon' })
  async handleBayarTelepon(@Payload() body: BayarTeleponDto) {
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
