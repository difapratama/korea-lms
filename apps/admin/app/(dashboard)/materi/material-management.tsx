"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  adminRequest,
  type LearningModule,
  type Lesson,
  type LessonType,
} from "@/src/lib/admin-api";
import { ActionFeedback, useAdminAction, useCourses } from "../dashboard-data";
import {
  buttonStyle,
  dangerButton,
  inputStyle,
  panelStyle,
  secondaryButton,
} from "../styles";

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

export function MaterialManagement({ courseId }: { courseId: string }) {
  const router = useRouter();
  const { courses, loading, error } = useCourses();
  const selectedCourse = courses.find((course) => course.id === courseId);

  return (
    <>
      <section className={panelStyle} aria-labelledby="module-heading">
        <h1
          id="module-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          Kelola Materi
        </h1>
        <label className="mt-4 block max-w-md text-sm font-medium">
          Pilih kursus
          <select
            className={`${inputStyle} mt-2`}
            value={selectedCourse?.id ?? ""}
            disabled={loading || Boolean(error)}
            onChange={(event) => {
              const id = event.target.value;
              router.push(
                id ? `/materi?kursus=${encodeURIComponent(id)}` : "/materi",
              );
            }}
          >
            <option value="">
              {loading ? "Memuat kursus…" : "Pilih kursus"}
            </option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </label>
        {!loading && !error && !selectedCourse && (
          <p className="mt-3 text-sm text-slate-600">
            {courseId
              ? "Kursus ini tidak ditemukan. Pilih kursus lain untuk mengelola materi."
              : "Pilih kursus untuk melihat modul dan lesson."}
          </p>
        )}
      </section>
      <ActionFeedback error={error} />
      {selectedCourse && (
        <CourseMaterials
          key={selectedCourse.id}
          selectedCourse={selectedCourse.id}
        />
      )}
    </>
  );
}

function CourseMaterials({ selectedCourse }: { selectedCourse: string }) {
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [loadingModules, setLoadingModules] = useState(true);
  const [loadError, setLoadError] = useState("");
  const { saving, error, notice, runAction } = useAdminAction();
  const [moduleForm, setModuleForm] = useState<ModuleForm>(emptyModule);
  const [moduleEditId, setModuleEditId] = useState("");

  const [lessonForm, setLessonForm] = useState<LessonForm>(emptyLesson);
  const [lessonEditId, setLessonEditId] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const lessonTitleInput = useRef<HTMLInputElement>(null);

  const loadModules = useCallback(async () => {
    const data = await adminRequest<LearningModule[]>(
      `admin/courses/${selectedCourse}/modules`,
    );
    setModules(data);
  }, [selectedCourse]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        await loadModules();
      } catch (err) {
        if (active)
          setLoadError(
            err instanceof Error ? err.message : "Gagal memuat modul",
          );
      } finally {
        if (active) setLoadingModules(false);
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, [loadModules]);

  useEffect(() => {
    if (selectedModule) lessonTitleInput.current?.focus();
  }, [selectedModule, lessonEditId]);

  async function saveModule() {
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

      await loadModules();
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
      await loadModules();
      if (selectedModule === id) chooseModule("");
      if (moduleEditId === id) {
        setModuleEditId("");
        setModuleForm(emptyModule);
      }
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

      await loadModules();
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
      await loadModules();
      if (lessonEditId === id) {
        setLessonEditId("");
        setLessonForm(emptyLesson);
      }
    }, "Lesson berhasil dihapus");
  }

  return (
    <>
      <ActionFeedback error={loadError || error} notice={notice} />
      <section className={panelStyle} aria-labelledby="materials-title">
        <h2
          id="materials-title"
          className="text-xl font-semibold tracking-tight"
        >
          Modul dan Lesson
        </h2>
        {loadingModules && (
          <p role="status" className="mt-4 text-sm text-slate-600">
            Memuat modul…
          </p>
        )}
        {!loadingModules && !loadError && (
          <fieldset disabled={saving} className="mt-4 min-w-0">
            <div className="grid gap-3 md:grid-cols-3">
              <input
                className={`${inputStyle} md:col-span-2`}
                aria-label="Judul modul"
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
                aria-label="Posisi modul"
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
                  className={secondaryButton}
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
              {modules.length === 0 && !error && (
                <p className="text-sm text-slate-600">
                  Belum ada modul di kursus ini.
                </p>
              )}
              {modules.map((module) => (
                <div
                  key={module.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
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
                        className={secondaryButton}
                        onClick={() => editModule(module)}
                      >
                        Edit
                      </button>
                      <button
                        className={dangerButton}
                        onClick={() => deleteModule(module.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  {selectedModule === module.id && (
                    <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                      <h4 className="font-semibold">
                        Lesson dalam {module.title}
                      </h4>
                      {module.lessons.length === 0 && (
                        <p className="text-sm text-slate-600">
                          Belum ada lesson di modul ini.
                        </p>
                      )}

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
                              className={secondaryButton}
                              onClick={() => editLesson(lesson)}
                            >
                              Edit
                            </button>
                            <button
                              className={dangerButton}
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
          </fieldset>
        )}
      </section>

      {/* LESSON EDITOR */}
      {selectedModule && (
        <section className={panelStyle}>
          <h2 className="mb-4 text-xl font-bold">
            {lessonEditId ? "Edit Lesson" : "Tambah Lesson"}
          </h2>

          <fieldset disabled={saving} className="min-w-0 space-y-3">
            <input
              className={inputStyle}
              ref={lessonTitleInput}
              aria-label="Judul lesson"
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
                aria-label="Jenis lesson"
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
                aria-label="Posisi lesson"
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

              <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm">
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
              aria-label="Isi materi"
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
              aria-label="URL media"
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
                  className={secondaryButton}
                  onClick={() => {
                    setLessonEditId("");
                    setLessonForm(emptyLesson);
                  }}
                >
                  Batal Edit
                </button>
              )}
            </div>
          </fieldset>
        </section>
      )}
    </>
  );
}
