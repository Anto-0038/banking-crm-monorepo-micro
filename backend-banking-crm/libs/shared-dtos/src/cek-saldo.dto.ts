// libs/shared-dtos/src/cek-saldo.dto.ts
import { IsNumber, IsNotEmpty } from 'class-validator';

export class CekSaldoDto {
  @IsNumber()
  @IsNotEmpty()
  norek: number;
}
