import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import {
  ListListeningQuestionsDto,
  SubmitListeningAnswerDto,
} from './dto/listening-question.dto';
import { ListeningService } from './listening.service';

@ApiTags('Listening')
@Controller('listening/questions')
export class ListeningController {
  constructor(private readonly listening: ListeningService) {}

  @Get()
  list(@Query() query: ListListeningQuestionsDto) {
    return this.listening.listPublic(query);
  }

  @Post(':id/answer')
  @HttpCode(200)
  answer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SubmitListeningAnswerDto,
  ) {
    return this.listening.submitAnswer(id, dto);
  }
}
