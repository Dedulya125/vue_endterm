import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type AuthUser } from '../common/auth.decorators.js';
import { dayjs } from '../common/dates.js';
import { CreateGoalDto, GoalQueryDto, UpdateGoalDto } from './goals.dto.js';
import { GoalsService } from './goals.service.js';

@ApiTags('Goals')
@Controller('goals')
export class GoalsController {
  constructor(private readonly goals: GoalsService) {}

  @Get()
  @ApiOperation({ summary: 'Monthly and yearly goals for a year' })
  overview(@CurrentUser() user: AuthUser, @Query() query: GoalQueryDto) {
    return this.goals.overview(user, query.year ?? dayjs().year());
  }

  @Post()
  @ApiOperation({ summary: 'Create a goal' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateGoalDto) {
    return this.goals.create(user, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a goal' })
  update(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateGoalDto) {
    return this.goals.update(user, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a goal' })
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.goals.remove(user, id);
  }
}
