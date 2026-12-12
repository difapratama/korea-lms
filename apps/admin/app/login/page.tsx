"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const formModes = [
  { id: "login", label: "Login Admin" },
  { id: "register", label: "Daftar Siswa" },
] as const;

const inputClassName = "w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<(typeof formModes)[number]["id"]>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const form = e.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    setError("");
    setRegistered(false);

    if (isRegister && name.length < 2) {
      setError("Nama lengkap harus berisi minimal 2 karakter.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/session/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { name, email, password } : { email, password }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        const message = result?.message;
        throw new Error(
          (Array.isArray(message) ? message.join(" ") : message)
            || (isRegister ? "Registrasi gagal" : "Login gagal"),
        );
      }

      if (isRegister) {
        form.reset();
        setRegistered(true);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-5 text-slate-900 scheme-light">
      <section className="w-full max-w-md space-y-5 rounded-2xl bg-white p-8 shadow-lg">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Korea LMS 🇰🇷
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isRegister
              ? "Buat akun siswa untuk belajar di aplikasi mobile Korea LMS."
              : "Login sebagai admin untuk mengelola materi pembelajaran."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          {formModes.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              disabled={loading}
              onClick={() => {
                setMode(id);
                setError("");
                setRegistered(false);
              }}
              className="rounded-md px-2 py-2 text-sm font-semibold text-slate-600 aria-pressed:bg-white aria-pressed:text-blue-900 aria-pressed:shadow-sm disabled:opacity-50"
            >
              {label}
            </button>
          ))}
        </div>

        <form key={mode} method="post" onSubmit={handleSubmit} className="space-y-5" aria-busy={loading}>
          {error && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div role="status">
            {registered && (
              <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                Akun siswa berhasil dibuat. Masuk dengan akun ini di aplikasi mobile Korea LMS.
              </p>
            )}
          </div>

          <fieldset disabled={loading} className="space-y-5">
            {isRegister && (
              <label className="block space-y-2">
                <span className="text-sm font-medium">Nama lengkap</span>
                <input name="name" autoComplete="name" required minLength={2} maxLength={100} className={inputClassName} />
              </label>
            )}

            <label className="block space-y-2">
              <span className="text-sm font-medium">{isRegister ? "Email" : "Email Admin"}</span>
              <input name="email" type="email" autoComplete="username" required className={inputClassName} />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Password</span>
              <input
                name="password"
                type="password"
                required
                minLength={isRegister ? 8 : undefined}
                maxLength={isRegister ? 128 : undefined}
                autoComplete={isRegister ? "new-password" : "current-password"}
                aria-describedby={isRegister ? "password-hint" : undefined}
                className={inputClassName}
              />
              {isRegister && <span id="password-hint" className="block text-sm text-slate-500">8–128 karakter.</span>}
            </label>

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-900 p-3 font-semibold text-white disabled:opacity-50"
            >
              {loading ? "Memproses..." : isRegister ? "Buat Akun Siswa" : "Login Admin"}
            </button>
          </fieldset>
        </form>
      </section>
    </main>
  );
}
