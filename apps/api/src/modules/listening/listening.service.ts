import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import {
  CreateListeningQuestionDto,
  ListListeningQuestionsDto,
  SubmitListeningAnswerDto,
  UpdateListeningQuestionDto,
} from './dto/listening-question.dto';

const publicQuestionFields = {
  id: true,
  prompt: true,
  audioUrl: true,
  durationSeconds: true,
  options: true,
  revision: true,
} satisfies Prisma.ListeningQuestionSelect;

@Injectable()
export class ListeningService {
  constructor(private readonly prisma: PrismaService) {}

  listPublic({ offset, limit }: ListListeningQuestionsDto) {
    return this.prisma.listeningQuestion.findMany({
      where: { status: 'PUBLISHED' },
      select: publicQuestionFields,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: offset,
      take: limit,
    });
  }

  async submitAnswer(id: string, dto: SubmitListeningAnswerDto) {
    const question = await this.prisma.listeningQuestion.findUnique({
      where: { id, status: 'PUBLISHED' },
      select: {
        revision: true,
        correctIndex: true,
        transcript: true,
        explanation: true,
      },
    });

    if (!question)
      throw new NotFoundException('Soal listening tidak ditemukan');
    if (question.revision !== dto.revision) {
      throw new ConflictException(
        'Soal sudah diperbarui. Muat ulang sebelum menjawab.',
      );
    }

    return {
      questionId: id,
      optionIndex: dto.optionIndex,
      isCorrect: dto.optionIndex === question.correctIndex,
      correctIndex: question.correctIndex,
      transcript: question.transcript,
      explanation: question.explanation,
    };
  }

  listAdmin({ offset, limit }: ListListeningQuestionsDto) {
    return this.prisma.listeningQuestion.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: offset,
      take: limit,
    });
  }

  async findAdmin(id: string) {
    const question = await this.prisma.listeningQuestion.findUnique({
      where: { id },
    });
    if (!question)
      throw new NotFoundException('Soal listening tidak ditemukan');
    return question;
  }

  create(dto: CreateListeningQuestionDto) {
    return this.prisma.listeningQuestion.create({ data: dto });
  }

  async update(id: string, dto: UpdateListeningQuestionDto) {
    const [question] = await this.prisma.listeningQuestion.updateManyAndReturn({
      where: { id, status: { not: 'ARCHIVED' } },
      data: {
        ...dto,
        transcript: dto.transcript ?? null,
        revision: { increment: 1 },
      },
    });
    if (!question) throw new NotFoundException('Soal aktif tidak ditemukan');
    return question;
  }

  async archive(id: string) {
    const { count } = await this.prisma.listeningQuestion.updateMany({
      where: { id },
      data: { status: 'ARCHIVED' },
    });
    if (!count) throw new NotFoundException('Soal listening tidak ditemukan');
    return { message: 'Soal listening berhasil diarsipkan' };
  }
}
