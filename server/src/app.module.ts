import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ActivityService } from './activity/activity.service.js';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { CalendarController } from './calendar/calendar.controller.js';
import { CalendarService } from './calendar/calendar.service.js';
import { GoalsController } from './goals/goals.controller.js';
import { GoalsService } from './goals/goals.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProjectsController } from './projects/projects.controller.js';
import { ProjectsService } from './projects/projects.service.js';
import { StatsController } from './stats/stats.controller.js';
import { StatsService } from './stats/stats.service.js';
import { TasksController } from './tasks/tasks.controller.js';
import { TasksService } from './tasks/tasks.service.js';
import { UsersController } from './users/users.controller.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, AuthModule],
  controllers: [
    AppController,
    TasksController,
    CalendarController,
    GoalsController,
    ProjectsController,
    UsersController,
    StatsController,
  ],
  providers: [ActivityService, TasksService, CalendarService, GoalsService, ProjectsService, StatsService],
})
export class AppModule {}
