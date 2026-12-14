import { CanActivate, Controller, ExecutionContext, Injectable, Post, Get, Body, UnauthorizedException, UseGuards, Req, ConflictException, UnauthorizedException as Unauthorized } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException('Token tidak ditemukan');
    try { req.user = await this.jwt.verifyAsync(token); return true; }
    catch { throw new UnauthorizedException('Token tidak valid'); }
  }
}

@Controller('auth')
export class AuthController {
  constructor(@InjectRepository(User) private users: Repository<User>, private jwt: JwtService) {}
  @Post('register') async register(@Body() body: { name: string; email: string; password: string }) {
    if (await this.users.exists({ where: { email: body.email } })) throw new ConflictException('Email sudah terdaftar');
    const user = await this.users.save(this.users.create({ name: body.name, email: body.email, password: await bcrypt.hash(body.password, 10) }));
    return { message: 'Registrasi berhasil', user: { id: user.id, name: user.name, email: user.email } };
  }
  @Post('login') async login(@Body() body: { email: string; password: string }) {
    const user = await this.users.createQueryBuilder('user').addSelect('user.password').where('user.email = :email', { email: body.email }).getOne();
    if (!user || !(await bcrypt.compare(body.password, user.password))) throw new Unauthorized('Email atau password salah');
    return { access_token: await this.jwt.signAsync({ sub: user.id, email: user.email }), token_type: 'Bearer', user: { id: user.id, name: user.name, email: user.email } };
  }
  @UseGuards(AuthGuard) @Get('me') async me(@Req() req: any) { return this.users.findOneBy({ id: req.user.sub }); }
  @UseGuards(AuthGuard) @Post('logout') logout() { return { message: 'Logout berhasil. Hapus token di client.' }; }
}
