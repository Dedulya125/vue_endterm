import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { presentUser } from '../common/presenters.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ChangePasswordDto, LoginDto, RegisterDto, UpdateProfileDto } from './auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) throw new ConflictException('An account with this email already exists');
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email, name: dto.name, position: dto.position || null, passwordHash },
    });
    const team = await this.prisma.team.findFirst({ orderBy: { id: 'asc' } });
    if (team) await this.prisma.team.update({ where: { id: team.id }, data: { members: { connect: { id: user.id } } } });
    return this.session(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Wrong email or password');
    }
    return this.session(user);
  }

  async me(userId: number) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return presentUser(user);
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const email = dto.email.toLowerCase();
    const taken = await this.prisma.user.findFirst({ where: { email, NOT: { id: userId } } });
    if (taken) throw new ConflictException('This email is already used by another account');
    await this.prisma.user.update({ where: { id: userId }, data: { name: dto.name, email, position: dto.position || null } });
    return this.me(userId);
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash))) throw new BadRequestException('Current password is wrong');
    if (dto.currentPassword === dto.newPassword) throw new BadRequestException('New password must differ from the current one');
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(dto.newPassword, 10) } });
    return { ok: true };
  }

  private async session(user: Parameters<typeof presentUser>[0]) {
    const token = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { token, user: presentUser(user) };
  }
}
