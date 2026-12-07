import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type AuthUser } from '../common/auth.decorators.js';
import { IsOptional, IsString } from 'class-validator';
import { TaskFiltersDto } from '../tasks/tasks.dto.js';
import { CalendarService } from './calendar.service.js';

class WeekQueryDto extends TaskFiltersDto {
  @IsOptional()
  @IsString()
  date?: string;
}

class MonthQueryDto extends TaskFiltersDto {
  @IsOptional()
  @IsString()
  month?: string;
}

@ApiTags('Calendar')
@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendar: CalendarService) {}

  @Get('week')
  @ApiOperation({ summary: 'Week view: 7 days with tasks and hour grid' })
  week(@CurrentUser() user: AuthUser, @Query() query: WeekQueryDto) {
    const { date, ...filters } = query;
    return this.calendar.week(user, date, filters);
  }

  @Get('month')
  @ApiOperation({ summary: 'Month grid with tasks and monthly goals' })
  month(@CurrentUser() user: AuthUser, @Query() query: MonthQueryDto) {
    const { month, ...filters } = query;
    return this.calendar.month(user, month, filters);
  }

  @Get('day/:date')
  @ApiOperation({ summary: 'One day: tasks and summary' })
  day(@CurrentUser() user: AuthUser, @Param('date') date: string, @Query() filters: TaskFiltersDto) {
    return this.calendar.day(user, date, filters);
  }
}
