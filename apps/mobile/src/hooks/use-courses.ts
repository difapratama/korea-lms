import { useEffect, useState } from "react";

import { learningApi } from "@/services/api";
import type { Course } from "@/types/learning";

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadCourses() {
      setLoading(true);
      setError(null);

      try {
        const data = await learningApi.getCourses();
        if (active) setCourses(data);
      } catch (error) {
        if (active) setError(error instanceof Error ? error.message : "Gagal memuat kursus");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCourses();
    return () => {
      active = false;
    };
  }, [reload]);

  return { courses, loading, error, retry: () => setReload((value) => value + 1) };
}
