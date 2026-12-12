"use client";

import { DashboardOverview } from "../dashboard-overview";
import { ActionFeedback, useCourses } from "./dashboard-data";

export default function OverviewPage() {
  const { courses, loading, error } = useCourses();

  if (loading) return <p role="status">Memuat ringkasan…</p>;
  if (error) return <ActionFeedback error={error} />;

  return <DashboardOverview courses={courses} />;
}
