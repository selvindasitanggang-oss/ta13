import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { createObserveModule } from '@nestjs/observe';
import { User } from './entities/user.entity';
import { Book } from './entities/book.entity';
import { Loan } from './entities/loan.entity';
import { AuthController, AuthGuard } from './auth';
import { BooksController } from './books';
import { LoansController } from './loans';
export const { ObserveModule, ObserveInstrument } = createObserveModule();
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ObserveModule.forRoot({ appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY', 
    appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET', serviceId: 'sipustaka_nest_707012500058' }), 
    TypeOrmModule.forRoot({ type: 'mysql', host: process.env.DB_HOST ?? 'localhost', port: Number(process.env.DB_PORT ?? 3306), 
      username: process.env.DB_USERNAME ?? 'root', password: process.env.DB_PASSWORD ?? '', database: process.env.DB_DATABASE ?? 'sipustaka_nest', entities: [User, Book, Loan], 
      synchronize: process.env.DB_SYNC === 'true' }), 
      TypeOrmModule.forFeature([User, Book, Loan]), JwtModule.register({ global: true, secret: process.env.JWT_SECRET ?? 'change-this-secret', signOptions: { expiresIn: '1d' } })],
  controllers: [AuthController, BooksController, LoansController], providers: [AuthGuard],
})
export class AppModule {}
