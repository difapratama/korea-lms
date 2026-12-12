"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { adminRequest, type AdminUser } from "@/src/lib/admin-api";
import { DashboardIcon } from "../dashboard-overview";

const navigation = [
  { path: "/", label: "Ringkasan", icon: "grid" },
  { path: "/kursus", label: "Kursus", icon: "book" },
  { path: "/materi", label: "Materi", icon: "draft" },
  { path: "/listening", label: "Bank Soal Listening", icon: "draft" },
] as const;

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const profile = await adminRequest<AdminUser>("auth/me");
        if (!active) return;
        if (profile.role !== "ADMIN") {
          router.replace("/login");
          return;
        }
        setUser(profile);
      } catch (err) {
        if (active)
          setError(err instanceof Error ? err.message : "Gagal memuat profil");
      } finally {
        if (active) setLoading(false);
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, [router]);

  async function logout() {
    await fetch("/api/session/logout", {
      method: "POST",
    });
    router.replace("/login");
  }

  if (loading) {
    return <main className="p-10 text-slate-600">Memuat dashboard...</main>;
  }

  if (!user) {
    return (
      <main className="p-10">
        <p className="text-red-600">{error || "Akses admin diperlukan"}</p>
        <Link href="/login" className="text-indigo-700 underline">
          Kembali ke Login
        </Link>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 lg:flex-row">
      <aside className="flex flex-col gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0 lg:px-4 lg:py-6">
        <div className="flex items-center gap-3 lg:px-2">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-700 text-white">
            <DashboardIcon name="book" />
          </div>
          <div>
            <p className="font-semibold tracking-tight">Korea LMS</p>
            <p className="text-xs text-slate-500">Panel Administrator</p>
          </div>
        </div>
        <nav
          aria-label="Navigasi dashboard"
          className="flex flex-wrap gap-1 lg:mt-4 lg:flex-col"
        >
          {navigation.map(({ path, label, icon }) => (
            <Link
              key={path}
              href={path}
              aria-current={pathname === path ? "page" : undefined}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 aria-[current=page]:bg-indigo-50 aria-[current=page]:text-indigo-800"
            >
              <DashboardIcon name={icon} className="size-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="flex min-w-0 items-center gap-2 border-t border-slate-200 pt-4 lg:mt-auto">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-800"
          >
            {Array.from(user.name.trim())[0]?.toUpperCase() || "A"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold" title={user.name}>
              {user.name}
            </p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Keluar"
            title="Keluar"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-indigo-800"
          >
            <DashboardIcon name="logout" className="size-[18px]" />
          </button>
        </div>
      </aside>
      <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 space-y-6 px-4 py-5 sm:px-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
