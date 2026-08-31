import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';

// 1. DTO untuk validasi saat input transaksi (Setor / Tarik)
export class CreateTransaksiDto {
  @IsNotEmpty()
  @IsNumber()
  norek!: number; // Tambahkan ! setelah nama variabel

  @IsNotEmpty()
  @IsNumber()
  @IsPositive({ message: 'Nominal transaksi harus lebih besar dari 0' })
  jumlah!: number;
}

// 2. DTO untuk transfer antar rekening
export class TransferDto {
  @IsNotEmpty()
  @IsNumber()
  norekPengirim!: number;

  @IsNotEmpty()
  @IsNumber()
  norekTujuan!: number;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive({ message: 'Nominal transaksi harus lebih besar dari 0' })
  jumlah!: number;
}

// 3. DTO untuk pembayaran tagihan telepon
export class BayarTeleponDto {
  @IsNotEmpty()
  @IsNumber()
  norek!: number;

  @IsNotEmpty()
  @IsString()
  noTelp!: string;
}
