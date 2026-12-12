"use client";

import { useEffect, useState } from "react";
import { adminRequest, type Course } from "@/src/lib/admin-api";

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const data = await adminRequest<Course[]>("admin/courses");
        if (active) setCourses(data);
      } catch (err) {
        if (active)
          setError(err instanceof Error ? err.message : "Gagal memuat kursus");
      } finally {
        if (active) setLoading(false);
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, []);

  async function loadCourses() {
    setCourses(await adminRequest<Course[]>("admin/courses"));
    setError("");
  }

  return { courses, loading, error, loadCourses };
}

export function useAdminAction() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function runAction(action: () => Promise<void>, message: string) {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await action();
      setNotice(message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operasi gagal");
    } finally {
      setSaving(false);
    }
  }

  return { saving, error, notice, runAction };
}

export function ActionFeedback({
  error,
  notice,
}: {
  error: string;
  notice?: string;
}) {
  if (error) {
    return (
      <div
        role="alert"
        className="sticky top-2 z-10 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        {error}
      </div>
    );
  }

  return notice ? (
    <div
      role="status"
      className="sticky top-2 z-10 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
    >
      {notice}
    </div>
  ) : null;
}
