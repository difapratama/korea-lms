import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import type { AuthRequest } from '../auth/guards/jwt-auth.guard';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { ProgressService } from './progress.service';

@ApiTags('Learning Progress')
@ApiBearerAuth()
@Controller()
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Post('lessons/:id/visit')
  visitLesson(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.progress.visitLesson(req.user.id, id);
  }

  @Patch('lessons/:id/complete')
  completeLesson(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthRequest,
  ) {
    return this.progress.completeLesson(req.user.id, id);
  }

  @Get('courses/:id/progress')
  getCourseProgress(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthRequest,
  ) {
    return this.progress.getCourseProgress(req.user.id, id);
  }

  @Get('me/learning/resume')
  getResumeLearning(@Req() req: AuthRequest) {
    return this.progress.getResumeLearning(req.user.id);
  }
}
