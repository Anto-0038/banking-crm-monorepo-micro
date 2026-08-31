// libs/shared-dtos/src/transfer.dto.ts
import { IsNumber, IsNotEmpty, Min } from 'class-validator';

export class TransferDto {
  @IsNumber()
  @IsNotEmpty()
  norekPengirim: number;

  @IsNumber()
  @IsNotEmpty()
  norekTujuan: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1, { message: 'Jumlah transfer harus lebih dari 0' })
  jumlah: number;
}
