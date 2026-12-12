"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CourseManagement } from "./course-management";

function Courses() {
  const create = useSearchParams().get("tambah") === "1";
  return <CourseManagement key={String(create)} createInitially={create} />;
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<p role="status">Memuat halaman kursus…</p>}>
      <Courses />
    </Suspense>
  );
}
