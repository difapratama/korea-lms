"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { MaterialManagement } from "./material-management";

function Materials() {
  const courseId = useSearchParams().get("kursus") ?? "";
  return <MaterialManagement courseId={courseId} />;
}

export default function MaterialsPage() {
  return (
    <Suspense fallback={<p role="status">Memuat halaman materi…</p>}>
      <Materials />
    </Suspense>
  );
}
