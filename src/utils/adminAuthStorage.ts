export const ADMIN_TOKEN_STORAGE_KEY = 'haebol_admin_auth_token_v1';
export const ADMIN_TAB_OPEN_KEY = 'haebol_admin_tab_open_v1';
export const ADMIN_TOKEN_TTL_MS = 1000 * 60 * 60 * 12;

export interface StoredAdminSession {
  token: string;
  expiresAt: number;
}

export interface AdminAuthStatusResponse {
  configured: boolean;
  envManaged: boolean;
  cfManagedNotice: boolean;
  authenticated: boolean;
}

function parseTokenExpMs(token: string): number | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  try {
    const normalized = token
      .slice(0, dotIdx)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const padLen = (4 - (normalized.length % 4)) % 4;
    const json = atob(normalized + '='.repeat(padLen));
    const parsed = JSON.parse(json) as { exp?: unknown };
    return typeof parsed.exp === 'number' && Number.isFinite(parsed.exp)
      ? parsed.exp
      : null;
  } catch {
    return null;
  }
}

export function clearStoredAdminToken(): void {
  try {
    localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors in restricted environments
  }
}

export function loadStoredAdminSession(): StoredAdminSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAdminSession>;
    if (
      typeof parsed.token !== 'string' ||
      parsed.token.length === 0 ||
      typeof parsed.expiresAt !== 'number' ||
      !Number.isFinite(parsed.expiresAt)
    ) {
      clearStoredAdminToken();
      return null;
    }

    const tokenExp = parseTokenExpMs(parsed.token);
    const effectiveExpiresAt =
      tokenExp !== null ? Math.min(parsed.expiresAt, tokenExp) : parsed.expiresAt;

    if (Date.now() >= effectiveExpiresAt) {
      clearStoredAdminToken();
      return null;
    }

    return {
      token: parsed.token,
      expiresAt: effectiveExpiresAt,
    };
  } catch {
    clearStoredAdminToken();
    return null;
  }
}

export function loadStoredAdminToken(): string | null {
  return loadStoredAdminSession()?.token ?? null;
}

export function saveStoredAdminToken(token: string): number {
  const maxExpiresAt = Date.now() + ADMIN_TOKEN_TTL_MS;
  const tokenExp = parseTokenExpMs(token);
  const expiresAt =
    tokenExp !== null && tokenExp > Date.now()
      ? Math.min(tokenExp, maxExpiresAt)
      : maxExpiresAt;

  try {
    localStorage.setItem(
      ADMIN_TOKEN_STORAGE_KEY,
      JSON.stringify({ token, expiresAt })
    );
  } catch {
    // ignore storage errors
  }
  return expiresAt;
}

export function isAdminTabOpen(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_TAB_OPEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminTabOpen(open: boolean): void {
  try {
    if (open) {
      sessionStorage.setItem(ADMIN_TAB_OPEN_KEY, '1');
    } else {
      sessionStorage.removeItem(ADMIN_TAB_OPEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export async function verifyAdminAuthStatus(
  token?: string | null
): Promise<AdminAuthStatusResponse> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch('/api/admin/auth/status', {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error('status_failed');
  }
  const data = (await res.json()) as Partial<AdminAuthStatusResponse>;
  return {
    configured: Boolean(data.configured),
    envManaged: Boolean(data.envManaged),
    cfManagedNotice: Boolean(data.cfManagedNotice),
    authenticated: Boolean(data.authenticated),
  };
}
