import { ApiError } from "./errors";

const getBaseUrl = (): string => {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";
  }
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";
};

async function parseResponse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (typeof body === "object" && body !== null && "error" in body && typeof (body as { error: unknown }).error === "object") {
      const err = (body as { error: { code?: string; message?: string } }).error;
      throw new ApiError(err.code ?? "UNKNOWN", err.message ?? res.statusText, res.status);
    }
    throw new ApiError("REQUEST_FAILED", res.statusText || "Request failed", res.status);
  }
  if (typeof body === "object" && body !== null && "success" in body && body.success === true && "data" in body) {
    return (body as { data: T }).data;
  }
  return body as T;
}

export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getBaseUrl().replace(/\/$/, "");
  const url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    ...init,
    method: "GET",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  return parseResponse<T>(res);
}

export async function apiPost<T>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
  const base = getBaseUrl().replace(/\/$/, "");
  const url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    ...init,
    method: "POST",
    headers: { "Content-Type": "application/json", ...init?.headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return parseResponse<T>(res);
}

export async function apiPatch<T>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
  const base = getBaseUrl().replace(/\/$/, "");
  const url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    ...init,
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...init?.headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return parseResponse<T>(res);
}
