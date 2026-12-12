"use client";

import { useEffect, useRef, useState } from "react";
import {
  adminRequest,
  type Course,
  type CourseStatus,
} from "@/src/lib/admin-api";
import { CourseCatalog } from "../../course-catalog";
import { courseStatusLabels, DashboardIcon } from "../../dashboard-overview";
import { ActionFeedback, useAdminAction, useCourses } from "../dashboard-data";
import {
  buttonStyle,
  inputStyle,
  panelStyle,
  secondaryButton,
} from "../styles";

type CourseForm = {
  title: string;
  slug: string;
  description: string;
  status: CourseStatus;
};
const emptyCourse: CourseForm = {
  title: "",
  slug: "",
  description: "",
  status: "DRAFT",
};

export function CourseManagement({
  createInitially,
}: {
  createInitially: boolean;
}) {
  const { courses, loading, error: listError, loadCourses } = useCourses();
  const { saving, error, notice, runAction } = useAdminAction();
  const [courseForm, setCourseForm] = useState<CourseForm>(emptyCourse);
  const [courseEditId, setCourseEditId] = useState("");
  const [courseEditorOpen, setCourseEditorOpen] = useState(createInitially);
  const courseTitleInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (courseEditorOpen) courseTitleInput.current?.focus();
  }, [courseEditorOpen, courseEditId]);

  async function saveCourse() {
    await runAction(async () => {
      const payload = {
        ...courseForm,
        title: courseForm.title.trim(),
        slug: courseForm.slug.trim(),
      };

      if (courseEditId) {
        await adminRequest(`admin/courses/${courseEditId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest("admin/courses", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await loadCourses();
      closeCourseEditor();
    }, "Course berhasil disimpan");
  }

  function editCourse(course: Course) {
    setCourseEditorOpen(true);
    setCourseEditId(course.id);
    setCourseForm({
      title: course.title,
      slug: course.slug,
      description: course.description ?? "",
      status: course.status,
    });
    courseTitleInput.current?.focus();
  }

  function closeCourseEditor() {
    setCourseEditorOpen(false);
    setCourseEditId("");
    setCourseForm(emptyCourse);
  }

  async function archiveCourse(id: string) {
    if (!window.confirm("Arsipkan course ini?")) return;

    await runAction(async () => {
      await adminRequest(`admin/courses/${id}`, {
        method: "DELETE",
      });
      await loadCourses();
      if (courseEditId === id) closeCourseEditor();
    }, "Course berhasil diarsipkan");
  }

  function createCourse() {
    setCourseEditId("");
    setCourseForm(emptyCourse);
    setCourseEditorOpen(true);
    courseTitleInput.current?.focus();
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Kursus</h1>
        <button
          type="button"
          className={`${buttonStyle} inline-flex items-center gap-2`}
          disabled={saving}
          onClick={createCourse}
        >
          <DashboardIcon name="plus" className="size-4" /> Tambah Kursus
        </button>
      </header>
      <ActionFeedback error={error || listError} notice={notice} />
      {courseEditorOpen && (
        <section className={panelStyle} aria-labelledby="course-editor-title">
          <h2
            id="course-editor-title"
            className="mb-4 text-xl font-semibold tracking-tight"
          >
            {courseEditId ? "Edit Kursus" : "Tambah Kursus"}
          </h2>

          <fieldset disabled={saving} className="grid gap-3 md:grid-cols-2">
            <input
              className={inputStyle}
              ref={courseTitleInput}
              aria-label="Judul kursus"
              placeholder="Judul kursus"
              value={courseForm.title}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  title: e.target.value,
                })
              }
            />

            <input
              className={inputStyle}
              aria-label="Slug kursus"
              placeholder="Slug: bahasa-korea-dasar"
              value={courseForm.slug}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  slug: e.target.value,
                })
              }
            />

            <textarea
              className={`${inputStyle} md:col-span-2`}
              aria-label="Deskripsi kursus"
              placeholder="Deskripsi kursus"
              rows={3}
              value={courseForm.description}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  description: e.target.value,
                })
              }
            />

            <select
              className={inputStyle}
              aria-label="Status kursus"
              value={courseForm.status}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  status: e.target.value as CourseStatus,
                })
              }
            >
              {Object.entries(courseStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </fieldset>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              disabled={saving || !courseForm.title || !courseForm.slug}
              onClick={saveCourse}
              className={buttonStyle}
            >
              Simpan Kursus
            </button>

            <button
              disabled={saving}
              onClick={closeCourseEditor}
              className={secondaryButton}
            >
              Batal
            </button>
          </div>
        </section>
      )}

      {loading && <p role="status">Memuat daftar kursus…</p>}
      {!loading && !listError && (
        <CourseCatalog
          courses={courses}
          busy={saving}
          onEdit={editCourse}
          onArchive={archiveCourse}
        />
      )}
    </div>
  );
}
