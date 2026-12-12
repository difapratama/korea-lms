import Link from "next/link";
import type { Course, CourseStatus } from "@/src/lib/admin-api";

export const courseStatusLabels: Record<CourseStatus, string> = {
  DRAFT: "Draf",
  PUBLISHED: "Terbit",
  ARCHIVED: "Arsip",
};

export const courseStatusStyles: Record<CourseStatus, string> = {
  DRAFT: "bg-amber-50 text-amber-800 ring-amber-200",
  PUBLISHED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  ARCHIVED: "bg-slate-100 text-slate-700 ring-slate-200",
};

const iconPaths = {
  book: "M12 7v14m0-14C9 4 5 4 2 5v14c3-1 7-1 10 2m0-14c3-3 7-3 10-2v14c-3-1-7-1-10 2",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  check: "m8 12 3 3 5-5m5 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  draft:
    "M13 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9m-6-6 6 6h-6zM9 13h6m-6 4h6",
  archive: "M3 4h18v4H3zm2 4v12h14V8m-9 4h4",
  search: "m16 16 4 4m-2-9a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  plus: "M12 5v14M5 12h14",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  logout: "M10 17l5-5-5-5m5 5H3m10-8h7v16h-7",
};

export function DashboardIcon({
  name,
  className = "size-5",
}: {
  name: keyof typeof iconPaths;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

const courseMetrics = [
  {
    label: "Total kursus",
    detail: "Semua status",
    icon: "book",
    style: "bg-indigo-50 text-indigo-700",
  },
  {
    label: "Kursus terbit",
    detail: "Tampil di katalog siswa",
    icon: "check",
    style: "bg-emerald-50 text-emerald-700",
    status: "PUBLISHED",
  },
  {
    label: "Kursus draf",
    detail: "Belum tampil di katalog",
    icon: "draft",
    style: "bg-amber-50 text-amber-800",
    status: "DRAFT",
  },
  {
    label: "Kursus arsip",
    detail: "Disimpan dalam arsip",
    icon: "archive",
    style: "bg-slate-100 text-slate-600",
    status: "ARCHIVED",
  },
] as const;

export function DashboardOverview({ courses }: { courses: Course[] }) {
  const totals = { DRAFT: 0, PUBLISHED: 0, ARCHIVED: 0 };
  for (const course of courses) totals[course.status] += 1;

  return (
    <section
      id="ringkasan"
      aria-labelledby="dashboard-title"
      className="scroll-mt-6 space-y-5"
    >
      <div className="relative isolate overflow-hidden rounded-2xl bg-indigo-950 px-6 py-8 text-white sm:px-8 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-20 -z-10 size-[30rem] rounded-full border border-white/15 bg-indigo-800/45 ring-[45px] ring-indigo-700/20 sm:-right-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-8 bottom-0 -z-10 hidden text-9xl leading-none font-bold text-indigo-300/20 lg:block"
        >
          한글
        </div>
        <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-indigo-200 uppercase">
          Persiapan EPS-TOPIK
        </p>
        <h1
          id="dashboard-title"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Dashboard Admin
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-6 text-indigo-100">
          Kelola kursus, modul, dan materi belajar bahasa Korea dalam satu
          tempat.
        </p>
        <Link
          id="tambah-kursus"
          href="/kursus?tambah=1"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-indigo-950 hover:bg-indigo-50"
        >
          <DashboardIcon name="plus" className="size-4" />
          Tambah Kursus
        </Link>
      </div>

      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        {courseMetrics.map((metric) => (
          <div
            key={metric.label}
            className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
          >
            <div
              className={`mb-3 grid size-9 place-items-center rounded-lg ${metric.style}`}
            >
              <DashboardIcon name={metric.icon} className="size-[18px]" />
            </div>
            <dt className="text-sm font-medium text-slate-600">
              {metric.label}
            </dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
              {"status" in metric ? totals[metric.status] : courses.length}
            </dd>
            <dd className="mt-1 text-xs leading-5 text-slate-500">
              {metric.detail}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
