import type { Course, CourseModule, LessonDetail } from "../types/learning";
import { getAccessToken, refreshAccessToken } from "./auth";
import type {
  LessonProgress,
  CourseProgress,
  ResumeLearning,
} from "../types/progress";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL) {
    throw new Error("EXPO_PUBLIC_API_URL belum diatur");
  }

  async function send(token: string | null) {
    return fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  }

  let token = await getAccessToken();
  let response = await send(token);

  // Refresh token jika JWT kedaluwarsa
  if (response.status === 401 && token) {
    token = await refreshAccessToken();

    if (token) {
      response = await send(token);
    }
  }

  if (!response.ok) {
    let message = `Request gagal (${response.status})`;

    try {
      const data = await response.json();

      if (typeof data.message === "string") {
        message = data.message;
      }
    } catch {
      // Response bukan JSON
    }

    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}

export const learningApi = {
  getCourses: () => request<Course[]>("/courses"),

  getCourse: (id: string) =>
    request<Course>(`/courses/${encodeURIComponent(id)}`),

  getModules: (id: string) =>
    request<CourseModule[]>(`/courses/${encodeURIComponent(id)}/modules`),

  getLesson: (id: string) =>
    request<LessonDetail>(`/lessons/${encodeURIComponent(id)}`),

  getProfile: () => request<import("./auth").User>("/auth/me"),

  visitLesson: (lessonId: string) =>
    request<LessonProgress>(`/lessons/${encodeURIComponent(lessonId)}/visit`, {
      method: "POST",
    }),

  completeLesson: (lessonId: string) =>
    request<LessonProgress>(
      `/lessons/${encodeURIComponent(lessonId)}/complete`,
      { method: "PATCH" },
    ),

  getCourseProgress: (courseId: string) =>
    request<CourseProgress>(
      `/courses/${encodeURIComponent(courseId)}/progress`,
    ),

  getResumeLearning: () =>
    request<ResumeLearning | null>("/me/learning/resume"),
};
