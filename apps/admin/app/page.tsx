"use client";

import { useCallback, useEffect, useState } from "react";
import {
  adminRequest,
  type AdminUser,
  type Course,
  type CourseStatus,
  type LearningModule,
  type Lesson,
  type LessonType,
} from "@/src/lib/admin-api";

type CourseForm = {
  title: string;
  slug: string;
  description: string;
  status: CourseStatus;
};

type ModuleForm = {
  title: string;
  position: number;
};

type LessonForm = {
  title: string;
  type: LessonType;
  content: string;
  mediaUrl: string;
  position: number;
  isFree: boolean;
};

const emptyCourse: CourseForm = {
  title: "",
  slug: "",
  description: "",
  status: "DRAFT",
};

const emptyModule: ModuleForm = {
  title: "",
  position: 0,
};

const emptyLesson: LessonForm = {
  title: "",
  type: "TEXT",
  content: "",
  mediaUrl: "",
  position: 0,
  isFree: true,
};

const inputStyle =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900";

const buttonStyle =
  "rounded-lg bg-blue-900 px-4 py-2 font-semibold text-white disabled:opacity-50";

export default function AdminDashboard() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [modules, setModules] = useState<LearningModule[]>([]);

  const [courseForm, setCourseForm] = useState<CourseForm>(emptyCourse);
  const [courseEditId, setCourseEditId] = useState("");

  const [moduleForm, setModuleForm] = useState<ModuleForm>(emptyModule);
  const [moduleEditId, setModuleEditId] = useState("");

  const [lessonForm, setLessonForm] = useState<LessonForm>(emptyLesson);
  const [lessonEditId, setLessonEditId] = useState("");
  const [selectedModule, setSelectedModule] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCourses = useCallback(async () => {
    const data = await adminRequest<Course[]>("admin/courses");
    setCourses(data);
    return data;
  }, []);

  const loadModules = useCallback(async (courseId: string) => {
    if (!courseId) {
      setModules([]);
      return;
    }

    const data = await adminRequest<LearningModule[]>(
      `admin/courses/${courseId}/modules`,
    );

    setModules(data);
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const profile = await adminRequest<AdminUser>("auth/me");

        if (profile.role !== "ADMIN") {
          window.location.assign("/login");
          return;
        }

        const data = await adminRequest<Course[]>("admin/courses");

        if (active) {
          setUser(profile);
          setCourses(data);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat data");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, []);

  async function selectCourse(id: string) {
    setSelectedCourse(id);
    setSelectedModule("");
    setLessonEditId("");
    setModuleEditId("");
    setError("");

    try {
      await loadModules(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat modul");
    }
  }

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
      setCourseEditId("");
      setCourseForm(emptyCourse);
    }, "Course berhasil disimpan");
  }

  function editCourse(course: Course) {
    setCourseEditId(course.id);
    setCourseForm({
      title: course.title,
      slug: course.slug,
      description: course.description ?? "",
      status: course.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function archiveCourse(id: string) {
    if (!window.confirm("Arsipkan course ini?")) return;

    await runAction(async () => {
      await adminRequest(`admin/courses/${id}`, {
        method: "DELETE",
      });
      await loadCourses();
      if (selectedCourse === id) {
        setSelectedCourse("");
        setModules([]);
      }
    }, "Course berhasil diarsipkan");
  }

  async function saveModule() {
    if (!selectedCourse) return;

    await runAction(async () => {
      if (moduleEditId) {
        await adminRequest(`admin/modules/${moduleEditId}`, {
          method: "PATCH",
          body: JSON.stringify(moduleForm),
        });
      } else {
        await adminRequest(`admin/courses/${selectedCourse}/modules`, {
          method: "POST",
          body: JSON.stringify(moduleForm),
        });
      }

      await loadModules(selectedCourse);
      setModuleForm(emptyModule);
      setModuleEditId("");
    }, "Module berhasil disimpan");
  }

  function editModule(module: LearningModule) {
    setModuleEditId(module.id);
    setModuleForm({
      title: module.title,
      position: module.position,
    });
  }

  async function deleteModule(id: string) {
    if (!window.confirm("Hapus module kosong ini?")) return;

    await runAction(async () => {
      await adminRequest(`admin/modules/${id}`, {
        method: "DELETE",
      });
      await loadModules(selectedCourse);
    }, "Module berhasil dihapus");
  }

  function chooseModule(id: string) {
    setSelectedModule(id);
    setLessonEditId("");
    setLessonForm(emptyLesson);
  }

  async function saveLesson() {
    if (!selectedModule) return;

    await runAction(async () => {
      const payload = {
        ...lessonForm,
        title: lessonForm.title.trim(),
        mediaUrl: lessonForm.mediaUrl.trim() || undefined,
      };

      if (lessonEditId) {
        await adminRequest(`admin/lessons/${lessonEditId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest(`admin/modules/${selectedModule}/lessons`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await loadModules(selectedCourse);
      setLessonEditId("");
      setLessonForm(emptyLesson);
    }, "Lesson berhasil disimpan");
  }

  function editLesson(lesson: Lesson) {
    setSelectedModule(lesson.moduleId);
    setLessonEditId(lesson.id);
    setLessonForm({
      title: lesson.title,
      type: lesson.type,
      content: lesson.content ?? "",
      mediaUrl: lesson.mediaUrl ?? "",
      position: lesson.position,
      isFree: lesson.isFree,
    });
  }

  async function deleteLesson(id: string) {
    if (!window.confirm("Hapus lesson ini secara permanen?")) {
      return;
    }

    await runAction(async () => {
      await adminRequest(`admin/lessons/${id}`, {
        method: "DELETE",
      });
      await loadModules(selectedCourse);
    }, "Lesson berhasil dihapus");
  }

  async function logout() {
    await fetch("/api/session/logout", {
      method: "POST",
    });
    window.location.assign("/login");
  }

  if (loading) {
    return <main className="p-10 text-slate-600">Memuat dashboard...</main>;
  }

  if (!user) {
    return (
      <main className="p-10">
        <p className="text-red-600">{error || "Akses admin diperlukan"}</p>
        <a href="/login" className="text-blue-700 underline">
          Kembali ke Login
        </a>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-blue-950 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Korea LMS Admin 🇰🇷</h1>
            <p className="text-sm text-blue-200">Course & Content Management</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm">{user.name}</span>
            <button
              onClick={logout}
              className="rounded-lg bg-white/15 px-4 py-2"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 p-5">
        {error && (
          <div className="rounded-lg bg-red-100 p-4 text-red-800">{error}</div>
        )}

        {notice && (
          <div className="rounded-lg bg-green-100 p-4 text-green-800">
            {notice}
          </div>
        )}

        {/* COURSE FORM */}
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            {courseEditId ? "Edit Course" : "Tambah Course"}
          </h2>

          <div className="grid gap-3 md:grid-cols-2">
            <input
              className={inputStyle}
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
              value={courseForm.status}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  status: e.target.value as CourseStatus,
                })
              }
            >
              <option value="DRAFT">DRAFT</option>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              disabled={saving || !courseForm.title || !courseForm.slug}
              onClick={saveCourse}
              className={buttonStyle}
            >
              Simpan Course
            </button>

            {courseEditId && (
              <button
                onClick={() => {
                  setCourseForm(emptyCourse);
                  setCourseEditId("");
                }}
                className="rounded-lg border px-4 py-2"
              >
                Batal Edit
              </button>
            )}
          </div>
        </section>

        {/* COURSE LIST */}
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Daftar Course ({courses.length})
          </h2>

          <div className="space-y-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
              >
                <div>
                  <h3 className="font-semibold">{course.title}</h3>
                  <p className="text-xs text-slate-500">
                    {course.slug} · {course.status}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => selectCourse(course.id)}
                    className={buttonStyle}
                  >
                    Kelola Materi
                  </button>
                  <button
                    onClick={() => editCourse(course)}
                    className="rounded-lg border px-3 py-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => archiveCourse(course.id)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-red-700"
                  >
                    Arsipkan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MODULE MANAGEMENT */}
        {selectedCourse && (
          <section className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-xl font-bold">Kelola Modules</h2>
            <p className="mb-4 text-sm text-slate-500">
              {courses.find((c) => c.id === selectedCourse)?.title}
            </p>

            <div className="grid gap-3 md:grid-cols-3">
              <input
                className={`${inputStyle} md:col-span-2`}
                placeholder="Judul module"
                value={moduleForm.title}
                onChange={(e) =>
                  setModuleForm({
                    ...moduleForm,
                    title: e.target.value,
                  })
                }
              />
              <input
                className={inputStyle}
                type="number"
                min={0}
                value={moduleForm.position}
                onChange={(e) =>
                  setModuleForm({
                    ...moduleForm,
                    position: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="mt-3 flex gap-2">
              <button
                className={buttonStyle}
                disabled={saving || !moduleForm.title}
                onClick={saveModule}
              >
                {moduleEditId ? "Update Module" : "Tambah Module"}
              </button>

              {moduleEditId && (
                <button
                  className="rounded-lg border px-4 py-2"
                  onClick={() => {
                    setModuleEditId("");
                    setModuleForm(emptyModule);
                  }}
                >
                  Batal
                </button>
              )}
            </div>

            <div className="mt-5 space-y-3">
              {modules.map((module) => (
                <div key={module.id} className="rounded-lg border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {module.position}. {module.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {module.lessons.length} lesson
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        className={buttonStyle}
                        onClick={() => chooseModule(module.id)}
                      >
                        Kelola Lesson
                      </button>
                      <button
                        className="rounded-lg border px-3 py-2"
                        onClick={() => editModule(module)}
                      >
                        Edit
                      </button>
                      <button
                        className="rounded-lg border border-red-200 px-3 py-2 text-red-700"
                        onClick={() => deleteModule(module.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  {selectedModule === module.id && (
                    <div className="mt-4 space-y-3 border-t pt-4">
                      <h4 className="font-semibold">
                        Lesson dalam {module.title}
                      </h4>

                      {module.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3"
                        >
                          <div>
                            <p className="font-medium">{lesson.title}</p>
                            <p className="text-xs text-slate-500">
                              {lesson.type} ·{" "}
                              {lesson.isFree ? "Free" : "Premium"}
                            </p>
                          </div>

                          <div className="flex gap-2">
                            <button
                              className="rounded-lg border px-3 py-2"
                              onClick={() => editLesson(lesson)}
                            >
                              Edit
                            </button>
                            <button
                              className="rounded-lg border border-red-200 px-3 py-2 text-red-700"
                              onClick={() => deleteLesson(lesson.id)}
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* LESSON EDITOR */}
        {selectedModule && selectedCourse && (
          <section className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-xl font-bold">
              {lessonEditId ? "Edit Lesson" : "Tambah Lesson"}
            </h2>

            <div className="space-y-3">
              <input
                className={inputStyle}
                placeholder="Judul lesson"
                value={lessonForm.title}
                onChange={(e) =>
                  setLessonForm({
                    ...lessonForm,
                    title: e.target.value,
                  })
                }
              />

              <div className="grid gap-3 md:grid-cols-3">
                <select
                  className={inputStyle}
                  value={lessonForm.type}
                  onChange={(e) =>
                    setLessonForm({
                      ...lessonForm,
                      type: e.target.value as LessonType,
                    })
                  }
                >
                  <option value="TEXT">TEXT</option>
                  <option value="VIDEO">VIDEO</option>
                  <option value="AUDIO">AUDIO</option>
                  <option value="QUIZ">QUIZ</option>
                </select>

                <input
                  type="number"
                  min={0}
                  className={inputStyle}
                  value={lessonForm.position}
                  onChange={(e) =>
                    setLessonForm({
                      ...lessonForm,
                      position: Number(e.target.value),
                    })
                  }
                />

                <label className="flex items-center gap-2 rounded-lg border px-3">
                  <input
                    type="checkbox"
                    checked={lessonForm.isFree}
                    onChange={(e) =>
                      setLessonForm({
                        ...lessonForm,
                        isFree: e.target.checked,
                      })
                    }
                  />
                  Materi Gratis
                </label>
              </div>

              <textarea
                className={inputStyle}
                rows={10}
                placeholder="Masukkan materi Hangul, kosakata, atau grammar..."
                value={lessonForm.content}
                onChange={(e) =>
                  setLessonForm({
                    ...lessonForm,
                    content: e.target.value,
                  })
                }
              />

              <input
                className={inputStyle}
                placeholder="Media URL (opsional)"
                value={lessonForm.mediaUrl}
                onChange={(e) =>
                  setLessonForm({
                    ...lessonForm,
                    mediaUrl: e.target.value,
                  })
                }
              />

              <div className="flex gap-2">
                <button
                  className={buttonStyle}
                  disabled={saving || !lessonForm.title}
                  onClick={saveLesson}
                >
                  {lessonEditId ? "Update Lesson" : "Simpan Lesson"}
                </button>

                {lessonEditId && (
                  <button
                    className="rounded-lg border px-4 py-2"
                    onClick={() => {
                      setLessonEditId("");
                      setLessonForm(emptyLesson);
                    }}
                  >
                    Batal Edit
                  </button>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
