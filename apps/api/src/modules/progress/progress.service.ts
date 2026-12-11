import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { LearningService } from '../learning/learning.service';

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly learning: LearningService,
  ) {}

  // Validasi akses sebelum mencatat progres
  private async checkAccess(userId: string, lessonId: string) {
    // Method ini sudah memeriksa:
    // 1. Course harus PUBLISHED
    // 2. Lesson Free bisa dibuka
    // 3. Lesson Premium butuh entitlement
    return this.learning.getPublicLesson(lessonId, userId);
  }

  // Mencatat lesson terakhir dibuka
  async visitLesson(userId: string, lessonId: string) {
    await this.checkAccess(userId, lessonId);

    const progress = await this.prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      create: {
        userId,
        lessonId,
        isCompleted: false,
        lastViewedAt: new Date(),
      },
      update: {
        lastViewedAt: new Date(),
      },
    });

    return {
      message: 'Aktivitas belajar tercatat',
      lessonId: progress.lessonId,
      isCompleted: progress.isCompleted,
      lastViewedAt: progress.lastViewedAt,
    };
  }

  // Menandai lesson selesai
  async completeLesson(userId: string, lessonId: string) {
    await this.checkAccess(userId, lessonId);

    const now = new Date();

    const progress = await this.prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      create: {
        userId,
        lessonId,
        isCompleted: true,
        completedAt: now,
        lastViewedAt: now,
      },
      update: {
        isCompleted: true,
        // Waktu pertama kali selesai dipertahankan
        // jika sebelumnya sudah completed.
        lastViewedAt: now,
      },
    });

    if (!progress.completedAt) {
      const updated = await this.prisma.lessonProgress.update({
        where: { id: progress.id },
        data: { completedAt: now },
      });

      return {
        message: 'Lesson selesai',
        lessonId: updated.lessonId,
        isCompleted: true,
        completedAt: updated.completedAt,
      };
    }

    return {
      message: 'Lesson selesai',
      lessonId: progress.lessonId,
      isCompleted: true,
      completedAt: progress.completedAt,
    };
  }

  async getCourseProgress(userId: string, courseId: string) {
    const course = await this.prisma.course.findFirst({
      where: {
        id: courseId,
        status: 'PUBLISHED',
      },
      select: {
        id: true,
        title: true,
      },
    });

    if (!course) {
      throw new NotFoundException('Course tidak ditemukan');
    }

    const [
      totalLessons,
      completedLessons,
      totalFreeLessons,
      completedFreeLessons,
    ] = await Promise.all([
      // Seluruh lesson, termasuk Premium
      this.prisma.lesson.count({
        where: {
          module: { courseId },
        },
      }),

      // Seluruh lesson yang selesai
      this.prisma.lessonProgress.count({
        where: {
          userId,
          isCompleted: true,
          lesson: {
            module: { courseId },
          },
        },
      }),

      // Hanya lesson Gratis
      this.prisma.lesson.count({
        where: {
          isFree: true,
          module: { courseId },
        },
      }),

      // Lesson Gratis yang selesai
      this.prisma.lessonProgress.count({
        where: {
          userId,
          isCompleted: true,
          lesson: {
            isFree: true,
            module: { courseId },
          },
        },
      }),
    ]);

    function percentage(completed: number, total: number) {
      return total === 0 ? 0 : Math.round((completed / total) * 100);
    }

    return {
      courseId: course.id,
      courseTitle: course.title,

      freeProgress: {
        totalLessons: totalFreeLessons,
        completedLessons: completedFreeLessons,
        percentage: percentage(completedFreeLessons, totalFreeLessons),
      },

      overallProgress: {
        totalLessons,
        completedLessons,
        percentage: percentage(completedLessons, totalLessons),
      },
    };
  }

  // Lesson terakhir dibuka siswa
  async getResumeLearning(userId: string) {
    const latest = await this.prisma.lessonProgress.findFirst({
      where: {
        userId,
        lastViewedAt: { not: null },
        lesson: {
          module: {
            course: {
              status: 'PUBLISHED',
            },
          },
        },
      },
      orderBy: {
        lastViewedAt: 'desc',
      },
      include: {
        lesson: {
          include: {
            module: {
              include: {
                course: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!latest) {
      return null;
    }

    const { lesson } = latest;

    // Periksa apakah akses Premium masih aktif
    let isLocked = false;

    if (!lesson.isFree) {
      const now = new Date();

      const entitlement = await this.prisma.userEntitlement.findFirst({
        where: {
          userId,
          startsAt: { lte: now },
          expiresAt: { gt: now },
        },
        select: { id: true },
      });

      isLocked = !entitlement;
    }

    return {
      courseId: lesson.module.course.id,
      courseTitle: lesson.module.course.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      isCompleted: latest.isCompleted,
      lastViewedAt: latest.lastViewedAt,
      isLocked,
    };
  }
}
