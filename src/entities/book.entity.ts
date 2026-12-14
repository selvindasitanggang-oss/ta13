import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Loan } from './loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 200 }) title: string;
  @Column({ length: 150 }) author: string;
  @Column({ nullable: true, length: 150 }) publisher: string;
  @Column({ type: 'int', nullable: true }) year: number;
  @Column({ type: 'int', default: 0 }) stock: number;
  @Column({ type: 'longblob', nullable: true, select: false }) cover: Buffer;
  @Column({ nullable: true, length: 50 }) coverMime: string;
  @OneToMany(() => Loan, (loan) => loan.book) loans: Loan[];
}
