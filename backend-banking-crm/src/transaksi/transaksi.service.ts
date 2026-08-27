import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { MasterBank } from './entities/master-bank.entity';
import { TransaksiNasabah } from './entities/transaksi-nasabah.entity';

@Injectable()
export class TransaksiService {
  constructor(
    @InjectRepository(MasterBank)
    private readonly masterBankRepository: Repository<MasterBank>,

    @InjectRepository(TransaksiNasabah)
    private readonly transaksiNasabahRepository: Repository<TransaksiNasabah>,

    private readonly dataSource: DataSource, // Digunakan untuk query table TRANSAKSI_TELKOM & transaksi atomik
  ) {}

  // 1. USE CASE: Cek Saldo
  async cekSaldo(norek: number): Promise<MasterBank> {
    const akun = await this.masterBankRepository.findOne({ where: { norek } });
    if (!akun) {
      throw new NotFoundException('Nomor rekening tidak ditemukan');
    }
    return akun;
  }

  // 2. USE CASE: Setor Tunai
  async setorTunai(
    norek: number,
    jumlah: number,
  ): Promise<{ saldoTerbaru: number }> {
    if (jumlah <= 0)
      throw new BadRequestException('Jumlah setor harus lebih dari 0');

    const akun = await this.cekSaldo(norek);

    // Gunakan Transaction untuk memastikan update saldo dan pencatatan riwayat aman
    await this.dataSource.transaction(async (manager) => {
      akun.saldo = Number(akun.saldo) + jumlah;
      await manager.save(MasterBank, akun);

      // Catat Mutasi Masuk (D = Debit / Credit tergantung aturan bank Anda, asumsi 'D' untuk Setor)
      const mutasi = this.transaksiNasabahRepository.create({
        norek: norek,
        status: 'D',
        uang: jumlah,
        statusKet: 1, // Keterangan Setor Tunai
      });
      await manager.save(TransaksiNasabah, mutasi);
    });

    const akunTerupdate = await this.cekSaldo(norek);
    return { saldoTerbaru: Number(akunTerupdate.saldo) };
  }

  // 3. USE CASE: Tarik Tunai
  async tarikTunai(
    norek: number,
    jumlah: number,
  ): Promise<{ saldoTerbaru: number }> {
    if (jumlah <= 0)
      throw new BadRequestException('Jumlah tarik harus lebih dari 0');

    const akun = await this.cekSaldo(norek);
    if (Number(akun.saldo) < jumlah) {
      throw new BadRequestException('Saldo tidak mencukupi');
    }

    await this.dataSource.transaction(async (manager) => {
      akun.saldo = Number(akun.saldo) - jumlah;
      await manager.save(MasterBank, akun);

      // Catat Mutasi Keluar ('C' = Credit)
      const mutasi = this.transaksiNasabahRepository.create({
        norek: norek,
        status: 'C',
        uang: jumlah,
        statusKet: 2, // Keterangan Tarik Tunai
      });
      await manager.save(TransaksiNasabah, mutasi);
    });

    const akunTerupdate = await this.cekSaldo(norek);
    return { saldoTerbaru: Number(akunTerupdate.saldo) };
  }

  // 4. USE CASE: Transfer Antar Rekening
  async transfer(norekPengirim: number, norekTujuan: number, jumlah: number) {
    if (jumlah <= 0)
      throw new BadRequestException('Jumlah transfer harus lebih dari 0');
    if (norekPengirim === norekTujuan)
      throw new BadRequestException('Tidak bisa transfer ke rekening sendiri');

    const pengirim = await this.cekSaldo(norekPengirim);
    const tujuan = await this.cekSaldo(norekTujuan);

    if (Number(pengirim.saldo) < jumlah) {
      throw new BadRequestException('Saldo pengirim tidak mencukupi');
    }

    await this.dataSource.transaction(async (manager) => {
      // Potong saldo pengirim
      pengirim.saldo = Number(pengirim.saldo) - jumlah;
      await manager.save(MasterBank, pengirim);

      // Tambah saldo tujuan
      tujuan.saldo = Number(tujuan.saldo) + jumlah;
      await manager.save(MasterBank, tujuan);

      // Catat riwayat transaksi pengirim
      const mutasiPengirim = this.transaksiNasabahRepository.create({
        norek: norekPengirim,
        status: 'C',
        uang: jumlah,
        statusKet: 3, // Keterangan Transfer Keluar
        norekDituju: norekTujuan,
      });
      await manager.save(TransaksiNasabah, mutasiPengirim);
    });

    const pengirimTerupdate = await this.cekSaldo(norekPengirim);

    return {
      namaPengirim: pengirim.nama,
      namaTujuan: tujuan.nama,
      sisaSaldoPengirim: Number(pengirimTerupdate.saldo),
    };
  }

  // 7. baris code yang terhubung dari controller --> USE CASE: Pembayaran Tagihan Telepon
  // Controller memanggil fungsi bayarTelepon di dalam Service untuk melakukan pengecekan saldo, pemotongan uang, dan pencatatan mutasi ke database (transaksi-nasabah.entity.ts).

  async bayarTelepon(norek: number, noTelp: string) {
    const pengirim = await this.cekSaldo(norek);

    // Karena tidak ada Entity untuk TRANSAKSI_TELKOM dan MASTER_PELANGGAN, kita pakai query mentah via dataSource
    const rowsTelpon: any[] = await this.dataSource.query(
      `SELECT 
        t."ID_PELANGGAN" AS "noTelp", 
        p."NAMA" AS "nama", 
        t."UANG" AS "tagihan", 
        t."STATUS" AS "status"
       FROM "TRANSAKSI_TELKOM" t
       LEFT JOIN "MASTER_PELANGGAN" p ON t."ID_PELANGGAN" = p."ID_PELANGGAN"
       WHERE t."ID_PELANGGAN" = $1`,
      [parseInt(noTelp)],
    );

    if (!rowsTelpon || rowsTelpon.length === 0) {
      throw new NotFoundException(
        'Nomor pelanggan tidak ditemukan di data transaksi telkom',
      );
    }

    const dataTagihan = rowsTelpon[0];

    // Variabel penyelamat
    const statusTagihan =
      dataTagihan.status !== undefined
        ? dataTagihan.status
        : dataTagihan.STATUS;
    const nominalTagihan =
      dataTagihan.tagihan !== undefined
        ? dataTagihan.tagihan
        : dataTagihan.UANG;
    const namaPelanggan =
      dataTagihan.nama !== undefined ? dataTagihan.nama : dataTagihan.NAMA;

    // ✅ FIX 1: Gunakan statusTagihan
    if (Number(statusTagihan) === 1) {
      throw new BadRequestException('Tagihan telepon sudah lunas');
    }

    // ✅ FIX 2: Gunakan nominalTagihan
    if (Number(pengirim.saldo) < Number(nominalTagihan)) {
      throw new BadRequestException(
        'Saldo tidak mencukupi untuk membayar tagihan',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      // ✅ FIX 3: Gunakan nominalTagihan untuk potong saldo
      pengirim.saldo = Number(pengirim.saldo) - Number(nominalTagihan);
      await manager.save(MasterBank, pengirim);

      // 2. Update status lunas di tabel telkom menggunakan query raw manager
      await manager.query(
        'UPDATE "TRANSAKSI_TELKOM" SET "STATUS" = 1 WHERE "ID_PELANGGAN" = $1',
        [parseInt(noTelp)],
      );

      // ✅ FIX 4: Gunakan nominalTagihan untuk nominal uang di mutasi
      const mutasi = this.transaksiNasabahRepository.create({
        norek: norek,
        status: 'C',
        uang: Number(nominalTagihan),
        statusKet: 4,
        noTlp: parseInt(noTelp),
      });
      await manager.save(TransaksiNasabah, mutasi);
    });

    const pengirimTerupdate = await this.cekSaldo(norek);

    // 8. Setelah proses transaksi sukses disimpan ke database (manager.save) dan saldo terbaru diambil (this.cekSaldo), blok return di bawah membungkus informasi penting tersebut ke dalam sebuah objek.
    //Kata kunci return melemparkan objek berisi namaPengirim, namaTujuan, nominalTransfer, dan sisaSaldoPengirim keluar dari fungsi bayarTelepon.
    return {
      namaPengirim: pengirim.nama,
      namaTujuan: namaPelanggan || 'PELANGGAN TELKOM', // ✅ FIX 5: Gunakan namaPelanggan
      nominalTransfer: Number(nominalTagihan), // ✅ FIX 6: Gunakan nominalTagihan
      sisaSaldoPengirim: Number(pengirimTerupdate.saldo),
    };
  }
}
