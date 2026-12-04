import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.types';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('users/me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get the authenticated local user profile' })
  getMe(@CurrentUser() user: AuthenticatedUser) { return this.users.getMe(user); }

  @Get('progress')
  @ApiOperation({ summary: 'Get the authenticated user progress' })
  getProgress(@CurrentUser() user: AuthenticatedUser) { return this.users.getProgress(user); }
}

