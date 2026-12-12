import Link from "next/link";
import { useState } from "react";
import type { Course, CourseStatus } from "@/src/lib/admin-api";
import {
  courseStatusLabels,
  courseStatusStyles,
  DashboardIcon,
} from "./dashboard-overview";

type CourseCatalogProps = {
  courses: Course[];
  busy: boolean;
  onEdit: (course: Course) => void;
  onArchive: (id: string) => void;
};

export function CourseCatalog({
  courses,
  busy,
  onEdit,
  onArchive,
}: CourseCatalogProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<CourseStatus | "">("");
  const search = query.trim().toLowerCase();
  const visibleCourses = courses.filter(
    (course) =>
      (!status || course.status === status) &&
      (course.title.toLowerCase().includes(search) ||
        course.slug.toLowerCase().includes(search)),
  );

  return (
    <section
      aria-labelledby="catalog-title"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 p-5">
        <div>
          <h2
            id="catalog-title"
            className="text-xl font-semibold tracking-tight"
          >
            Daftar Kursus
          </h2>
          <p className="mt-1 text-sm text-slate-600" role="status">
            Menampilkan {visibleCourses.length} dari {courses.length} kursus
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <label className="relative min-w-40 flex-1">
            <span className="sr-only">Cari judul atau slug</span>
            <DashboardIcon
              name="search"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari kursus…"
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm"
            />
          </label>
          <label>
            <span className="sr-only">Filter status kursus</span>
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as CourseStatus | "")
              }
              className="h-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Semua status</option>
              {Object.entries(courseStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {visibleCourses.length > 0 ? (
        <div
          className="overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Tabel daftar kursus"
        >
          <table className="w-full text-left text-sm max-md:block">
            <thead className="border-y border-slate-200 bg-slate-50 text-slate-600 max-md:sr-only">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">
                  Kursus
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-5 py-3 text-right font-medium">
                  Tindakan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 max-md:block max-md:border-t max-md:border-slate-200">
              {visibleCourses.map((course) => (
                <tr
                  key={course.id}
                  className="hover:bg-slate-50 max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:items-center"
                >
                  <th
                    scope="row"
                    className="w-full px-5 py-4 text-left font-semibold wrap-anywhere"
                  >
                    {course.title}
                    <span className="mt-0.5 block text-xs font-normal text-slate-500">
                      {course.slug}
                    </span>
                  </th>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${courseStatusStyles[course.status]}`}
                    >
                      {courseStatusLabels[course.status]}
                    </span>
                  </td>
                  <td className="px-3 pb-3 md:px-5 md:py-4 max-md:col-span-2">
                    <div className="flex flex-wrap gap-1 whitespace-nowrap md:flex-nowrap md:justify-end">
                      <Link
                        href={`/materi?kursus=${encodeURIComponent(course.id)}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-2 font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        Kelola Materi{" "}
                        <DashboardIcon name="arrow" className="size-4" />
                      </Link>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onEdit(course)}
                        className="rounded-md px-2 py-2 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy || course.status === "ARCHIVED"}
                        onClick={() => onArchive(course.id)}
                        className="rounded-md px-2 py-2 font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        Arsipkan
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border-t border-slate-200 px-5 py-10 text-center">
          <p className="font-semibold">
            {courses.length ? "Kursus tidak ditemukan" : "Belum ada kursus"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {courses.length
              ? "Coba kata kunci atau status lain."
              : "Gunakan tombol Tambah Kursus untuk membuat kursus pertama."}
          </p>
        </div>
      )}
    </section>
  );
}
