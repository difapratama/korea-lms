import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';
import { LearningService } from './learning.service';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';

type OptionalAuthRequest = Request & {
  user?: {
    id: string;
    role: string;
  };
};

@Controller()
export class PublicLearningController {
  constructor(private readonly learning: LearningService) {}

  @Get('courses/:courseId/modules')
  getCurriculum(@Param('courseId', ParseUUIDPipe) courseId: string) {
    return this.learning.getPublicCurriculum(courseId);
  }

  @Get('lessons/:lessonId')
  @UseGuards(OptionalJwtAuthGuard)
  getLesson(
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Req() request: OptionalAuthRequest,
  ) {
    return this.learning.getPublicLesson(lessonId, request.user?.id);
  }
}
