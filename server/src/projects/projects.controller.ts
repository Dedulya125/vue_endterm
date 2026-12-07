import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles, type AuthUser } from '../common/auth.decorators.js';
import { CreateProjectDto, CreateTeamDto, UpdateProjectDto, UpdateTeamDto } from './projects.dto.js';
import { ProjectsService } from './projects.service.js';

@ApiTags('Projects and teams')
@Controller()
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get('navigation')
  @ApiOperation({ summary: 'Projects and teams for the sidebar' })
  navigation(@CurrentUser() user: AuthUser) {
    return this.projects.navigation(user);
  }

  @Get('options')
  @ApiOperation({ summary: 'Select options: projects, users, statuses, priorities' })
  options() {
    return this.projects.options();
  }

  @Get('projects/:id')
  @ApiOperation({ summary: 'Project page: info and stats' })
  get(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.projects.get(user, id);
  }

  @Roles('ADMIN')
  @Post('projects')
  @ApiOperation({ summary: 'Create a project (admin)' })
  createProject(@CurrentUser() user: AuthUser, @Body() dto: CreateProjectDto) {
    return this.projects.createProject(user, dto);
  }

  @Roles('ADMIN')
  @Patch('projects/:id')
  @ApiOperation({ summary: 'Update a project (admin)' })
  updateProject(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProjectDto) {
    return this.projects.updateProject(id, dto);
  }

  @Roles('ADMIN')
  @Delete('projects/:id')
  @ApiOperation({ summary: 'Delete a project (admin)' })
  removeProject(@Param('id', ParseIntPipe) id: number) {
    return this.projects.removeProject(id);
  }

  @Roles('ADMIN')
  @Post('teams')
  @ApiOperation({ summary: 'Create a team (admin)' })
  createTeam(@Body() dto: CreateTeamDto) {
    return this.projects.createTeam(dto);
  }

  @Get('teams/:id')
  @ApiOperation({ summary: 'Team page: members and their tasks' })
  getTeam(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.projects.getTeam(user, id);
  }

  @Roles('ADMIN')
  @Patch('teams/:id')
  @ApiOperation({ summary: 'Update a team and its members (admin)' })
  updateTeam(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTeamDto) {
    return this.projects.updateTeam(id, dto);
  }

  @Roles('ADMIN')
  @Delete('teams/:id')
  @ApiOperation({ summary: 'Delete a team (admin)' })
  removeTeam(@Param('id', ParseIntPipe) id: number) {
    return this.projects.removeTeam(id);
  }
}
