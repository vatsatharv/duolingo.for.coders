import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/auth.types';
import { ResourceIdDto } from '../learning/dto/resource-id.dto';
import { ProgressService } from './progress.service';

@ApiTags('progress')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('lessons')
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Post(':id/complete')
  @ApiOperation({ summary: 'Mark a lesson complete and award XP once' })
  complete(@Param() params: ResourceIdDto, @CurrentUser() user: AuthenticatedUser) {
    return this.progress.completeLesson(user, params.id);
  }
}

@ApiTags('progress')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('progress')
export class StreakController {
  constructor(private readonly progress: ProgressService) {}

  @Get('streak')
  @ApiOperation({ summary: 'Get current learning streak' })
  getStreak(@CurrentUser() user: AuthenticatedUser) {
    return this.progress.getStreak(user);
  }
}

