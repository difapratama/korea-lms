import { NextRequest, NextResponse } from "next/server";

const API = process.env.API_BASE_URL;
const isProduction = process.env.NODE_ENV === "production";

export async function POST(request: NextRequest) {
  // Tolak request cross-origin.
  const origin = request.headers.get("origin");

  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json(
      { message: "Origin tidak diizinkan" },
      { status: 403 },
    );
  }

  if (!API) {
    return NextResponse.json(
      { message: "API_BASE_URL belum diatur" },
      { status: 500 },
    );
  }

  try {
    const { email, password } = await request.json();

    const response = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message ?? "Login gagal" },
        { status: response.status },
      );
    }

    // Dashboard hanya untuk ADMIN.
    if (data.user?.role !== "ADMIN") {
      // Cabut session yang terlanjur dibuat di NestJS.
      await fetch(`${API}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refreshToken: data.refreshToken,
        }),
      }).catch(() => undefined);

      return NextResponse.json(
        { message: "Akun ini bukan Administrator" },
        { status: 403 },
      );
    }

    const result = NextResponse.json({
      message: "Login berhasil",
      user: data.user,
    });

    result.cookies.set("admin_access", data.accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 15 * 60,
    });

    result.cookies.set("admin_refresh", data.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return result;
  } catch {
    return NextResponse.json(
      { message: "Gagal terhubung ke API" },
      { status: 502 },
    );
  }
}
