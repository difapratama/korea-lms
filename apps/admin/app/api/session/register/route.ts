import { NextRequest, NextResponse } from "next/server";

const API = process.env.API_BASE_URL;

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ message: "Origin tidak diizinkan" }, { status: 403 });
  }

  if (!API) {
    return NextResponse.json({ message: "API_BASE_URL belum diatur" }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.name !== "string" || typeof body?.email !== "string" || typeof body?.password !== "string") {
    return NextResponse.json({ message: "Isi nama lengkap, email, dan password." }, { status: 400 });
  }

  const name = body.name.trim();
  const email = body.email.trim();
  const password = body.password;

  try {
    const response = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
      cache: "no-store",
    });
    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message ?? "Registrasi gagal" },
        { status: response.status },
      );
    }

    // Registrasi web membuat akun siswa tanpa membuka sesi dashboard.
    await fetch(`${API}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: data.refreshToken }),
      signal: AbortSignal.timeout(3_000),
    }).catch(() => undefined);

    return NextResponse.json({ message: "Akun siswa berhasil dibuat" }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Gagal terhubung ke API" }, { status: 502 });
  }
}
