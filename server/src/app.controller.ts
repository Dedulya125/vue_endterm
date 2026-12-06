import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './common/auth.decorators.js';
import { PrismaService } from './prisma/prisma.service.js';

@Public()
@ApiTags('Health')
@Controller('health')
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Server and database check' })
  async health() {
    const users = await this.prisma.user.count();
    return { status: 'ok', users };
  }
}
