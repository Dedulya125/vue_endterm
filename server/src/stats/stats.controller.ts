import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type AuthUser } from '../common/auth.decorators.js';
import { StatsService } from './stats.service.js';

@ApiTags('Stats')
@Controller()
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Dashboard: cards, workload, timeline, upcoming' })
  dashboard(@CurrentUser() user: AuthUser) {
    return this.stats.dashboard(user);
  }

  @Get('my-tasks/overview')
  @ApiOperation({ summary: 'My Tasks overview: charts and recent activity' })
  overview(@CurrentUser() user: AuthUser) {
    return this.stats.overview(user);
  }
}
