import { NextRequest, NextResponse } from "next/server";

const API = process.env.API_BASE_URL;
const isProduction = process.env.NODE_ENV === "production";

type Context = {
  params: Promise<{ path: string[] }>;
};

const allowedPaths = [
  /^auth\/me$/,
  /^admin\/courses(?:\/[a-zA-Z0-9-]+)?$/,
  /^admin\/courses\/[a-zA-Z0-9-]+\/modules$/,
  /^admin\/modules(?:\/[a-zA-Z0-9-]+)?$/,
  /^admin\/modules\/[a-zA-Z0-9-]+\/lessons$/,
  /^admin\/lessons(?:\/[a-zA-Z0-9-]+)?$/,
  /^admin\/listening\/questions(?:\/[a-zA-Z0-9-]+)?$/,
];

function authorizedPath(path: string) {
  return allowedPaths.some((pattern) => pattern.test(path));
}

async function handler(request: NextRequest, context: Context) {
  const { path } = await context.params;
  const route = path.join("/");

  if (!authorizedPath(route)) {
    return NextResponse.json(
      { message: "Endpoint tidak diizinkan" },
      { status: 404 },
    );
  }

  if (!API) {
    return NextResponse.json(
      { message: "API_BASE_URL belum diatur" },
      { status: 500 },
    );
  }

  // Proteksi dasar CSRF untuk operasi perubahan data.
  if (!["GET", "HEAD"].includes(request.method)) {
    const origin = request.headers.get("origin");

    if (origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { message: "Origin tidak diizinkan" },
        { status: 403 },
      );
    }
  }

  const accessToken = request.cookies.get("admin_access")?.value;

  const refreshToken = request.cookies.get("admin_refresh")?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ message: "Silakan login" }, { status: 401 });
  }

  try {
    // Bisa digunakan ulang jika request harus di-retry.
    const body = ["GET", "HEAD"].includes(request.method)
      ? undefined
      : await request.text();

    async function forward(token: string) {
      return fetch(`${API}/${route}${request.nextUrl.search}`, {
        method: request.method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        },
        body,
        cache: "no-store",
      });
    }

    let response = accessToken ? await forward(accessToken) : null;

    let newTokens: {
      accessToken: string;
      refreshToken: string;
    } | null = null;

    // Refresh bila access token tidak ada / kedaluwarsa.
    if ((!response || response.status === 401) && refreshToken) {
      const refreshed = await fetch(`${API}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });

      if (refreshed.ok) {
        newTokens = await refreshed.json();
        response = await forward(newTokens!.accessToken);
      } else if (refreshed.status === 401) {
        const unauthorized = NextResponse.json(
          { message: "Session berakhir, login kembali" },
          { status: 401 },
        );

        unauthorized.cookies.delete("admin_access");
        unauthorized.cookies.delete("admin_refresh");

        return unauthorized;
      } else {
        return NextResponse.json(
          { message: "Gagal memperbarui session" },
          { status: 502 },
        );
      }
    }

    if (!response) {
      return NextResponse.json(
        { message: "Session tidak valid" },
        { status: 401 },
      );
    }

    const responseBody = await response.text();

    const result = new NextResponse(responseBody, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });

    if (newTokens) {
      result.cookies.set("admin_access", newTokens.accessToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        path: "/",
        maxAge: 15 * 60,
      });

      result.cookies.set("admin_refresh", newTokens.refreshToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });
    }

    return result;
  } catch {
    return NextResponse.json(
      { message: "Backend NestJS tidak dapat diakses" },
      { status: 502 },
    );
  }
}

export async function GET(request: NextRequest, context: Context) {
  return handler(request, context);
}

export async function POST(request: NextRequest, context: Context) {
  return handler(request, context);
}

export async function PATCH(request: NextRequest, context: Context) {
  return handler(request, context);
}

export async function PUT(request: NextRequest, context: Context) {
  return handler(request, context);
}

export async function DELETE(request: NextRequest, context: Context) {
  return handler(request, context);
}
