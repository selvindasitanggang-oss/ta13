import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Post, Put, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Response } from 'express';
import { Book } from './entities/book.entity';
import { BookDto } from './dto/book.dto';
import { AuthGuard } from './auth';
type UploadFile = { buffer: Buffer; mimetype: string };

@Controller('books')
export class BooksController {
  constructor(@InjectRepository(Book) private books: Repository<Book>) {}
  @Get() list() { return this.books.find({ select: { id: true, title: true, author: true, publisher: true, year: true, stock: true } }); }
  @Get(':id') async detail(@Param('id', ParseIntPipe) id: number) { const b = await this.books.findOne({ where: { id }, select: { id: true, title: true, author: true, publisher: true, year: true, stock: true } }); if (!b) throw new NotFoundException('Buku tidak ditemukan'); return b; }
  @UseGuards(AuthGuard) @Post() @UseInterceptors(FileInterceptor('cover', { limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: (_r, f, cb) => /^image\/(jpeg|png)$/.test(f.mimetype) ? cb(null, true) : cb(new BadRequestException('Sampul harus JPG, JPEG, atau PNG'), false) }))
  async create(@Body() dto: BookDto, @UploadedFile() file?: UploadFile) { const b = this.books.create(dto); if (file) { b.cover = file.buffer; b.coverMime = file.mimetype; } return this.books.save(b); }
  @UseGuards(AuthGuard) @Put(':id') @UseInterceptors(FileInterceptor('cover', { limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: (_r, f, cb) => /^image\/(jpeg|png)$/.test(f.mimetype) ? cb(null, true) : cb(new BadRequestException('Sampul harus JPG, JPEG, atau PNG'), false) }))
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: BookDto, @UploadedFile() file?: UploadFile) { const b = await this.books.findOne({ where: { id }, select: { id: true, title: true, author: true, publisher: true, year: true, stock: true, cover: true, coverMime: true } }); if (!b) throw new NotFoundException('Buku tidak ditemukan'); Object.assign(b, dto); if (file) { b.cover = file.buffer; b.coverMime = file.mimetype; } return this.books.save(b); }
  @UseGuards(AuthGuard) @Delete(':id') async remove(@Param('id', ParseIntPipe) id: number) { const b = await this.books.findOneBy({ id }); if (!b) throw new NotFoundException('Buku tidak ditemukan'); await this.books.remove(b); return { message: 'Buku dihapus' }; }
  @Get(':id/cover') async cover(@Param('id', ParseIntPipe) id: number, @Res() res: Response) { const b = await this.books.createQueryBuilder('book').addSelect('book.cover').where('book.id = :id', { id }).getOne(); if (!b || !b.cover) throw new NotFoundException('Sampul tidak ditemukan'); res.type(b.coverMime ?? 'image/jpeg').send(b.cover); }
}
