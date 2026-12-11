
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const ACCESS_KEY = 'korea_lms_access';
const REFRESH_KEY = 'korea_lms_refresh';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
};

type TokenResponse = {
  accessToken: string;
  refreshToken: string;
};

export type AuthResponse = TokenResponse & {
  user: User;
  message: string;
};

let refreshPromise: Promise<string | null> | null = null;

function getApiUrl() {
  if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL belum diatur');
  }
  return API_URL;
}

async function parseResponse(response: Response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message ?? 'Request gagal',
    );
  }

  return data;
}

export async function saveTokens(
  tokens: TokenResponse,
) {
  await SecureStore.setItemAsync(
    ACCESS_KEY,
    tokens.accessToken,
  );

  await SecureStore.setItemAsync(
    REFRESH_KEY,
    tokens.refreshToken,
  );
}

export async function clearTokens() {
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
}

export async function getAccessToken() {
  return SecureStore.getItemAsync(ACCESS_KEY);
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  const response = await fetch(
    `${getApiUrl()}/auth/login`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    },
  );

  const data = (await parseResponse(response)) as AuthResponse;

  await saveTokens(data);
  return data;
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const response = await fetch(
    `${getApiUrl()}/auth/register`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    },
  );

  const data = (await parseResponse(response)) as AuthResponse;

  await saveTokens(data);
  return data;
}

async function doRefresh(): Promise<string | null> {
  const refreshToken =
    await SecureStore.getItemAsync(REFRESH_KEY);

  if (!refreshToken) return null;

  const response = await fetch(
    `${getApiUrl()}/auth/refresh`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    },
  );

  if (!response.ok) {
    // Jangan hapus session jika hanya terjadi
    // gangguan server sementara.
    if (response.status === 400 ||
        response.status === 401) {
      await clearTokens();
    }
    return null;
  }

  const tokens = (await response.json()) as TokenResponse;

  await saveTokens(tokens);
  return tokens.accessToken;
}

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function getValidAccessToken() {
  const current = await getAccessToken();

  if (current) return current;

  return refreshAccessToken();
}

export async function logout() {
  const refreshToken =
    await SecureStore.getItemAsync(REFRESH_KEY);

  try {
    if (refreshToken) {
      await fetch(`${getApiUrl()}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    await clearTokens();
  }
}
