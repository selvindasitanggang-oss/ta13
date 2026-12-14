import { Body, ConflictException, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthGuard } from './auth';
import { Loan } from './entities/loan.entity';
import { Book } from './entities/book.entity';
import { CreateLoanDto, UpdateLoanDto } from './dto/loan.dto';

@UseGuards(AuthGuard) @Controller('loans')
export class LoansController {
  constructor(@InjectRepository(Loan) private loans: Repository<Loan>, @InjectRepository(Book) private books: Repository<Book>) {}
  @Get() mine(@Req() req: any) { return this.loans.find({ where: { userId: req.user.sub }, relations: { book: true } }); }
  @Post() async create(@Body() dto: CreateLoanDto, @Req() req: any) {
    const book = await this.books.findOneBy({ id: dto.bookId }); if (!book) throw new NotFoundException('Buku tidak ditemukan');
    if (book.stock < 1) throw new ConflictException('Stok buku habis');
    await this.books.decrement({ id: book.id }, 'stock', 1);
    return this.loans.save(this.loans.create({ ...dto, userId: req.user.sub, status: 'Dipinjam' }));
  }
  @Patch(':id') async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateLoanDto, @Req() req: any) { const loan = await this.owned(id, req.user.sub); if (dto.status !== 'Dikembalikan') throw new ForbiddenException('Status yang diizinkan: Dikembalikan'); if (loan.status !== 'Dikembalikan') await this.books.increment({ id: loan.bookId }, 'stock', 1); loan.status = dto.status; return this.loans.save(loan); }
  @Delete(':id') async remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) { const loan = await this.owned(id, req.user.sub); if (loan.status !== 'Dikembalikan') await this.books.increment({ id: loan.bookId }, 'stock', 1); await this.loans.remove(loan); return { message: 'Peminjaman dihapus' }; }
  private async owned(id: number, userId: number) { const loan = await this.loans.findOneBy({ id }); if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan'); if (loan.userId !== userId) throw new ForbiddenException('Anda tidak memiliki peminjaman ini'); return loan; }
}
