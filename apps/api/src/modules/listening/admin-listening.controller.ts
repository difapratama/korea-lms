import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AdminGuard } from '../auth/guards/admin.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CreateListeningQuestionDto,
  ListListeningQuestionsDto,
  UpdateListeningQuestionDto,
} from './dto/listening-question.dto';
import { ListeningService } from './listening.service';

@ApiTags('Admin Listening')
@ApiBearerAuth()
@Controller('admin/listening/questions')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminListeningController {
  constructor(private readonly listening: ListeningService) {}

  @Get()
  list(@Query() query: ListListeningQuestionsDto) {
    return this.listening.listAdmin(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.listening.findAdmin(id);
  }

  @Post()
  create(@Body() dto: CreateListeningQuestionDto) {
    return this.listening.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateListeningQuestionDto,
  ) {
    return this.listening.update(id, dto);
  }

  @Delete(':id')
  archive(@Param('id', ParseUUIDPipe) id: string) {
    return this.listening.archive(id);
  }
}
