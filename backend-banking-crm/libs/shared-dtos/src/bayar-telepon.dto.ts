// libs/shared-dtos/src/bayar-telepon.dto.ts
import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class BayarTeleponDto {
  @IsNumber()
  @IsNotEmpty()
  norek: number;

  @IsString()
  @IsNotEmpty()
  noTelp: string;
}
