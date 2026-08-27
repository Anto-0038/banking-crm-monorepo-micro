import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('MASTER_BANK') // Harus sama persis dengan nama tabel di SQL
export class MasterBank {
  @PrimaryColumn({ name: 'NOREK' })
  norek: number;

  @Column({ name: 'NAMA', length: 30 })
  nama: string;

  @Column({ name: 'ALAMAT', length: 50, nullable: true })
  alamat: string;

  @Column({ name: 'NOTLP', type: 'numeric', nullable: true })
  notlp: number;

  @Column({ name: 'SALDO', type: 'numeric', default: 0 })
  saldo: number;

  @Column({ name: 'USER_ID', type: 'bigint', nullable: true })
  userId: number;
}
