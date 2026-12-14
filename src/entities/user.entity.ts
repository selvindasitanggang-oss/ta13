import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Loan } from './loan.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 100 }) name: string;
  @Column({ unique: true, length: 150 }) email: string;
  @Column({ select: false }) password: string;
  @OneToMany(() => Loan, (loan) => loan.user) loans: Loan[];
}
