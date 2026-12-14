export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "STUDENT";
};

export async function adminRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/backend/${path}`, {
    ...options,
    cache: "no-store",
    credentials: "same-origin",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    window.location.assign("/login");
    throw new Error("Session telah berakhir");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));

    const message = body.message;

    throw new Error(
      Array.isArray(message)
        ? message.join(", ")
        : typeof message === "string"
          ? message
          : `Request gagal (${response.status})`,
    );
  }

  return response.json() as Promise<T>;
}
