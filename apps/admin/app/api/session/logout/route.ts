import { NextRequest, NextResponse } from "next/server";

const API = process.env.API_BASE_URL;

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json(
      { message: "Origin tidak diizinkan" },
      { status: 403 },
    );
  }

  const refreshToken = request.cookies.get("admin_refresh")?.value;

  try {
    if (refreshToken && API) {
      await fetch(`${API}/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });
    }
  } catch {
    // Bersihkan cookie lokal meskipun server gagal.
  }

  const response = NextResponse.json({
    message: "Logout lokal berhasil",
  });

  response.cookies.delete("admin_access");
  response.cookies.delete("admin_refresh");

  return response;
}
