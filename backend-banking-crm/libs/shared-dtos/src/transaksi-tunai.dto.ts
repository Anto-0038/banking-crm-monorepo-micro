// libs/shared-dtos/src/transaksi-tunai.dto.ts
import { IsNumber, IsNotEmpty, Min } from 'class-validator';

export class TransaksiTunaiDto {
  @IsNumber()
  @IsNotEmpty()
  norek: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1, { message: 'Jumlah harus lebih dari 0' })
  jumlah: number;
}
