"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { adminRequest } from "@/src/lib/admin-api";

type QuestionInput = {
  prompt: string;
  audioUrl: string;
  durationSeconds: number | null;
  options: string[];
  correctIndex: number;
  transcript: string | null;
  explanation: string;
};

type QuestionStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
type Question = QuestionInput & { id: string; status: QuestionStatus };
type QuestionForm = Omit<QuestionInput, "durationSeconds"> & { durationSeconds: string };

const endpoint = "admin/listening/questions";
const pageSize = 20;
const labels: Record<QuestionStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Terbit",
  ARCHIVED: "Arsip",
};
const statusStyles: Record<QuestionStatus, string> = {
  DRAFT: "bg-amber-50 text-amber-800 ring-amber-200",
  PUBLISHED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  ARCHIVED: "bg-slate-100 text-slate-700 ring-slate-200",
};
const emptyQuestion: QuestionForm = {
  prompt: "", audioUrl: "", durationSeconds: "", options: ["", "", "", ""], correctIndex: 0,
  transcript: null, explanation: "",
};

const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900";
const primary = "rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50";
const secondary = "rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50";

export function ListeningBank() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [page, setPage] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [listError, setListError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState<QuestionForm | null>(null);
  const [editing, setEditing] = useState<Question | null>(null);
  const [status, setStatus] = useState<Exclude<QuestionStatus, "ARCHIVED">>("DRAFT");
  const [previewUrl, setPreviewUrl] = useState("");
  const promptInput = useRef<HTMLTextAreaElement>(null);

  const editorOpen = form !== null;
  const visibleQuestions = questions.slice(0, pageSize);
  const hasNextPage = questions.length > pageSize;
  const questionOffset = page * pageSize;

  useEffect(() => {
    let active = true;

    async function loadQuestions() {
      setLoading(true);
      setListError("");
      try {
        const data = await adminRequest<Question[]>(`${endpoint}?offset=${page * pageSize}&limit=${pageSize + 1}`);
        if (active) setQuestions(data);
      } catch (error) {
        if (active) setListError(error instanceof Error ? error.message : "Gagal memuat soal Listening");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadQuestions();
    return () => { active = false; };
  }, [page, refresh]);

  useEffect(() => {
    if (editorOpen) promptInput.current?.focus();
  }, [editorOpen, editing?.id]);

  function openEditor(question: Question | null) {
    setActionError("");
    setNotice("");
    setPreviewUrl("");
    setEditing(question);
    setStatus(question?.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT");
    setForm(question ? {
      prompt: question.prompt, audioUrl: question.audioUrl, options: question.options,
      durationSeconds: question.durationSeconds?.toString() ?? "",
      correctIndex: question.correctIndex, transcript: question.transcript, explanation: question.explanation,
    } : emptyQuestion);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || saving) return;

    setActionError("");
    setNotice("");
    setSaving(true);
    try {
      const input: QuestionInput = {
        ...form,
        durationSeconds: form.durationSeconds === "" ? null : Number(form.durationSeconds),
      };
      const question = await adminRequest<Question>(editing ? `${endpoint}/${editing.id}` : endpoint, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(editing ? { ...input, status } : input),
      });
      setEditing(question);
      setNotice(question.status === "PUBLISHED" ? "Soal diterbitkan." : "Draft tersimpan. Ubah status ke Terbit untuk menerbitkannya.");
      if (!editing) setPage(0);
      setRefresh((value) => value + 1);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Gagal menyimpan soal");
    } finally {
      setSaving(false);
    }
  }

  async function archive(question: Question) {
    if (saving || !window.confirm(`Arsipkan soal “${question.prompt}”? Soal akan hilang dari daftar siswa.`)) return;

    setNotice("");
    setActionError("");
    setSaving(true);
    try {
      await adminRequest(`${endpoint}/${question.id}`, { method: "DELETE" });
      if (editing?.id === question.id) {
        setForm(null);
        setEditing(null);
      }
      setNotice("Soal berhasil diarsipkan.");
      setRefresh((value) => value + 1);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Gagal mengarsipkan soal");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="listening" aria-labelledby="listening-heading" className="min-w-0 scroll-mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="listening-heading" className="text-xl font-semibold tracking-tight">Bank Soal Listening</h2>
          <p className="mt-1 text-sm text-slate-600">Kelola soal pilihan ganda dan audio latihan EPS-TOPIK.</p>
        </div>
        <button type="button" className={primary} disabled={saving} onClick={() => openEditor(null)}>Tambah soal</button>
      </div>

      {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {actionError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{actionError}</p>}

      {form && (
        <form onSubmit={save} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="mb-3 font-semibold">{editing ? "Edit soal" : "Tambah soal"}</h3>
          <fieldset disabled={saving} className="grid gap-3 text-sm">
            <label>
              Pertanyaan
              <textarea ref={promptInput} className={input} rows={2} required maxLength={1000} value={form.prompt}
                onChange={(event) => setForm({ ...form, prompt: event.target.value })} />
            </label>
            <div>
              <label className="block">
                URL audio MP3
                <input type="url" pattern="https?://.+" className={input} required maxLength={2048} placeholder="https://…/soal-01.mp3" value={form.audioUrl}
                  onChange={(event) => { setForm({ ...form, audioUrl: event.target.value }); setPreviewUrl(""); }} />
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button type="button" className={secondary} disabled={!/^https?:\/\//.test(form.audioUrl)} onClick={() => setPreviewUrl(form.audioUrl)}>Pratinjau audio</button>
                {previewUrl && <audio controls preload="none" src={previewUrl} aria-label="Pratinjau MP3" className="max-w-full" />}
              </div>
            </div>
            <label className="max-w-xs">
              Batas waktu menjawab (detik)
              <input type="number" min={1} max={3600} step={1} className={input} placeholder="Misalnya 60" value={form.durationSeconds}
                onChange={(event) => setForm({ ...form, durationSeconds: event.target.value })} />
              <span className="mt-1 block text-xs text-slate-600">Kosongkan jika soal tidak memiliki batas waktu.</span>
            </label>
            <fieldset className="grid gap-2 sm:grid-cols-2">
              <legend className="mb-1 text-sm font-medium">Pilihan jawaban — pilih satu sebagai kunci</legend>
              {form.options.map((option, index) => {
                const letter = String.fromCharCode(65 + index);
                return (
                  <div key={letter} className="flex items-center gap-2">
                    <input type="radio" name="listening-correct-index" aria-label={`Jadikan ${letter} jawaban benar`} checked={form.correctIndex === index}
                      onChange={() => setForm({ ...form, correctIndex: index })} />
                    <label className="flex min-w-0 flex-1 items-center gap-2">
                      {letter}
                      <input className={input} required maxLength={500} value={option}
                        onChange={(event) => setForm({ ...form, options: form.options.map((value, i) => i === index ? event.target.value : value) })} />
                    </label>
                  </div>
                );
              })}
            </fieldset>
            <label>
              Transkrip (opsional)
              <textarea className={input} rows={2} maxLength={10000} value={form.transcript ?? ""}
                onChange={(event) => setForm({ ...form, transcript: event.target.value || null })} />
            </label>
            <label>
              Pembahasan
              <textarea className={input} rows={3} required maxLength={5000} value={form.explanation}
                onChange={(event) => setForm({ ...form, explanation: event.target.value })} />
            </label>
            {editing && (
              <label className="max-w-xs">
                Status
                <select className={input} value={status} onChange={(event) => setStatus(event.target.value === "PUBLISHED" ? "PUBLISHED" : "DRAFT")}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Terbit</option>
                </select>
              </label>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={primary}>{saving ? "Menyimpan…" : status === "PUBLISHED" ? "Simpan dan terbitkan" : "Simpan draft"}</button>
              <button type="button" className={secondary} onClick={() => setForm(null)}>Tutup editor</button>
            </div>
          </fieldset>
        </form>
      )}

      {loading ? <p role="status" className="text-sm text-slate-600">Memuat soal…</p> : listError ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <p role="alert" className="text-red-700">{listError}</p>
          <button type="button" className={secondary} onClick={() => setRefresh((value) => value + 1)}>Coba lagi</button>
        </div>
      ) : visibleQuestions.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm">
          <p className="font-semibold">{page === 0 ? "Belum ada soal Listening" : "Halaman ini tidak berisi soal"}</p>
          <p className="mt-1 text-slate-600">
            {page === 0 ? "Gunakan tombol Tambah soal untuk membuat soal pertama." : "Kembali ke halaman sebelumnya untuk melihat daftar soal."}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm max-md:block">
            <caption className="sr-only">Daftar soal Listening</caption>
            <thead className="bg-slate-50 text-slate-600 max-md:sr-only">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Pertanyaan</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Kunci jawaban</th>
                <th scope="col" className="px-4 py-3 font-medium">Durasi</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 max-md:block md:border-t md:border-slate-200">
              {visibleQuestions.map((question, index) => (
                <tr key={question.id} className="hover:bg-slate-50 max-md:grid max-md:grid-cols-[auto_minmax(0,1fr)] max-md:items-center">
                  <th scope="row" className="w-full px-4 py-3 text-left align-top font-medium max-md:col-span-2">
                    <div className="flex items-start gap-2">
                      <span className="shrink-0 tabular-nums text-slate-500">{questionOffset + index + 1}.</span>
                      <span className="min-w-0 whitespace-pre-line wrap-anywhere">{question.prompt}</span>
                    </div>
                  </th>
                  <td className="px-4 py-3 align-top max-md:py-0">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[question.status]}`}>
                      {labels[question.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-top text-slate-700 max-md:py-0 max-md:pl-0">
                    <span className="md:sr-only">Kunci: </span>
                    <span className="font-semibold">{String.fromCharCode(65 + question.correctIndex)}</span>
                  </td>
                  <td className="px-4 py-3 align-top text-slate-700 max-md:col-span-2 max-md:pb-0">
                    <span className="md:sr-only">Durasi: </span>
                    {question.durationSeconds == null ? "Tanpa batas" : `${question.durationSeconds} detik`}
                  </td>
                  <td className="px-4 py-3 align-top max-md:col-span-2">
                    {question.status === "ARCHIVED" ? (
                      <span className="block text-right text-slate-500 max-md:sr-only" aria-label="Tidak ada tindakan">—</span>
                    ) : (
                      <div className="flex flex-wrap gap-2 md:flex-nowrap md:justify-end">
                        <button type="button" className={secondary} disabled={saving} onClick={() => openEditor(question)}>Edit</button>
                        <button type="button" className={`${secondary} text-red-700`} disabled={saving} onClick={() => archive(question)}>Arsipkan</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        {!loading && !listError && visibleQuestions.length > 0 && (
          <p className="text-slate-600">Menampilkan soal {questionOffset + 1}–{questionOffset + visibleQuestions.length}</p>
        )}
        {(page > 0 || hasNextPage) && (
          <nav aria-label="Paginasi soal Listening" className="ml-auto flex flex-wrap items-center gap-2">
            <button type="button" className={secondary} disabled={loading || saving || page === 0} onClick={() => setPage(page - 1)}>Sebelumnya</button>
            <span className="text-slate-600">Halaman {page + 1}</span>
            <button type="button" className={secondary} disabled={loading || saving || Boolean(listError) || !hasNextPage} onClick={() => setPage(page + 1)}>Berikutnya</button>
          </nav>
        )}
      </div>
    </section>
  );
}
