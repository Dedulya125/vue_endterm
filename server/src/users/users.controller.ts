import { BadRequestException, Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { CurrentUser, Roles, type AuthUser } from '../common/auth.decorators.js';
import { percent, todayStr, toDate } from '../common/dates.js';
import { presentUser } from '../common/presenters.js';
import { Role } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

class UpdateRoleDto {
  @IsEnum(Role)
  role: Role;
}

@Roles('ADMIN')
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'All users with task stats (admin)' })
  async list() {
    const today = toDate(todayStr());
    const users = await this.prisma.user.findMany({
      orderBy: [{ role: 'asc' }, { name: 'asc' }],
      include: {
        teams: { select: { id: true, name: true } },
        tasks: { select: { status: true, date: true } },
      },
    });
    return users.map((user) => {
      const done = user.tasks.filter((t) => t.status === 'DONE').length;
      const overdue = user.tasks.filter((t) => t.status !== 'DONE' && t.date < today).length;
      return {
        ...presentUser(user),
        teams: user.teams,
        stats: { total: user.tasks.length, done, overdue, completion: percent(done, user.tasks.length) },
        joinedAt: user.createdAt,
      };
    });
  }

  @Patch(':id/role')
  @ApiOperation({ summary: 'Change a user role (admin)' })
  async updateRole(@CurrentUser() me: AuthUser, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto) {
    if (id === me.id) throw new BadRequestException('You cannot change your own role');
    const user = await this.prisma.user.update({ where: { id }, data: { role: dto.role } });
    return presentUser(user);
  }
}
