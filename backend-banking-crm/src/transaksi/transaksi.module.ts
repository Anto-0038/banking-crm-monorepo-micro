import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransaksiService } from './transaksi.service';
import { TransaksiController } from './transaksi.controller';
import { MasterBank } from './entities/master-bank.entity';
import { TransaksiNasabah } from './entities/transaksi-nasabah.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MasterBank, TransaksiNasabah])],
  controllers: [TransaksiController],
  providers: [TransaksiService],
})
export class TransaksiModule {}
