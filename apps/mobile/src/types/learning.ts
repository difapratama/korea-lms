export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnail: string | null;
};

export type LessonSummary = {
  id: string;
  title: string;
  type: "TEXT" | "VIDEO" | "AUDIO" | "QUIZ";
  position: number;
  isFree: boolean;
};

export type CourseModule = {
  id: string;
  title: string;
  position: number;
  lessons: LessonSummary[];
};

export type LessonDetail = {
  id: string;
  title: string;
  type: LessonSummary["type"];
  content: string | null;
  mediaUrl: string | null;
  isFree: boolean;
};
