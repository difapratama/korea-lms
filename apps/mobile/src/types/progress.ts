export type LessonProgress = {
  message: string;
  lessonId: string;
  isCompleted: boolean;
  lastViewedAt?: string | null;
  completedAt?: string | null;
};


export type ProgressSummary = {
  totalLessons: number;
  completedLessons: number;
  percentage: number;
};

export type CourseProgress = {
  courseId: string;
  courseTitle: string;
  freeProgress: ProgressSummary;
  overallProgress: ProgressSummary;
};


export type ResumeLearning = {
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  isCompleted: boolean;
  lastViewedAt: string;
  isLocked: boolean;
};
