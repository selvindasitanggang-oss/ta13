import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { Book } from './book.entity';

@Entity('loans')
export class Loan {
  @PrimaryGeneratedColumn() id: number;
  @Column() userId: number;
  @Column() bookId: number;
  @Column({ type: 'date' }) loanDate: string;
  @Column({ type: 'date' }) dueDate: string;
  @Column({ length: 30, default: 'Dipinjam' }) status: string;
  @ManyToOne(() => User, (user) => user.loans, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'userId' }) user: User;
  @ManyToOne(() => Book, (book) => book.loans, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'bookId' }) book: Book;
}
