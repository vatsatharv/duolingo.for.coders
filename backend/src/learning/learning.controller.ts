import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LearningService } from './learning.service';
import { ResourceIdDto } from './dto/resource-id.dto';

@ApiTags('learning')
@Controller()
export class LearningController {
  constructor(private readonly learning: LearningService) {}

  @Get('courses')
  @ApiOperation({ summary: 'List public courses' })
  @ApiResponse({ status: 200, description: 'Public course summaries.' })
  listCourses() { return this.learning.listCourses(); }

  @Get('courses/:id')
  @ApiOperation({ summary: 'Get a course and its chapter summaries' })
  @ApiResponse({ status: 404, description: 'Course not found.' })
  getCourse(@Param() params: ResourceIdDto) { return this.learning.getCourse(params.id); }

  @Get('courses/:id/chapters')
  @ApiOperation({ summary: 'List chapters in a course' })
  listChapters(@Param() params: ResourceIdDto) { return this.learning.listChapters(params.id); }

  @Get('chapters/:id/lessons')
  @ApiOperation({ summary: 'List lessons in a chapter' })
  listLessons(@Param() params: ResourceIdDto) { return this.learning.listLessons(params.id); }

  @Get('lessons/:id')
  @ApiOperation({ summary: 'Get a lesson' })
  getLesson(@Param() params: ResourceIdDto) { return this.learning.getLesson(params.id); }

  @Get('lessons/:id/problems')
  @ApiOperation({ summary: 'List learner-safe problems in a lesson' })
  listProblems(@Param() params: ResourceIdDto) { return this.learning.listProblems(params.id); }
}

