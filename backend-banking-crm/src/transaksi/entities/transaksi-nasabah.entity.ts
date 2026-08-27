import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('TRANSAKSI_NASABAH')
export class TransaksiNasabah {
  @PrimaryGeneratedColumn({ name: 'ID_TRANSAKSI_NASABAH' })
  idTransaksiNasabah: number;

  @Column({ name: 'NOREK' })
  norek: number;

  @CreateDateColumn({ name: 'TANGGAL' })
  tanggal: Date;

  @Column({ name: 'STATUS', length: 1 })
  status: string; // 'D' atau 'C'

  @Column({ name: 'UANG', type: 'numeric' })
  uang: number;

  @Column({ name: 'STATUS_KET', type: 'smallint', nullable: true })
  statusKet: number;

  @Column({ name: 'NOREK_DITUJU', nullable: true })
  norekDituju: number;

  @Column({ name: 'NO_TLP', type: 'numeric', nullable: true })
  noTlp: number;
}
