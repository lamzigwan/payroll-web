import { getAuthToken, notifyUnauthorized } from "./auth";

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnauthorizedError";
  }
}

interface RequestOptions {
  skipAuth?: boolean;
  silentUnauthorized?: boolean;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 45_000;

const parseError = async (response: Response): Promise<string> => {
  try {
    const data = (await response.json()) as { message?: string };
    if (data?.message) return data.message;
  } catch {
    // fallback to HTTP status
  }
  return `请求失败 (HTTP ${response.status})`;
};

const request = async (
  url: string,
  fetchInit: RequestInit,
  options: RequestOptions = {},
): Promise<Response> => {
  const { skipAuth, silentUnauthorized, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  const headers = new Headers(fetchInit.headers);
  const token = skipAuth ? undefined : getAuthToken();

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const signal =
    fetchInit.signal ??
    (typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
      ? AbortSignal.timeout(timeoutMs)
      : undefined);

  const response = await fetch(url, {
    cache: "no-store",
    ...fetchInit,
    headers,
    signal,
  });

  if (response.status === 401 && !skipAuth) {
    const message = await parseError(response);
    if (token && getAuthToken() === token) {
      notifyUnauthorized(silentUnauthorized ? undefined : message);
    }
    throw new UnauthorizedError(message);
  }

  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response;
};

const extractFileName = (disposition: string, fallback: string) => {
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      // fall through
    }
  }
  const quotedMatch = disposition.match(/filename="([^"]+)"/i);
  if (quotedMatch?.[1]) {
    return quotedMatch[1];
  }
  return fallback;
};

const get = async <Data = unknown>(url: string, options?: RequestOptions): Promise<Data> => {
  const response = await request(
    url,
    { method: "GET", headers: { Accept: "application/json" } },
    options,
  );
  return response.json() as Promise<Data>;
};

const post = async <Data = unknown>(
  url: string,
  body?: unknown,
  options?: RequestOptions,
): Promise<Data> => {
  const response = await request(
    url,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    },
    options,
  );
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as Data;
};

const postForm = async <Data = unknown>(
  url: string,
  body: FormData,
  options?: RequestOptions,
): Promise<Data> => {
  const response = await request(
    url,
    {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
    },
    options,
  );
  return response.json() as Promise<Data>;
};

const getBlob = async (url: string, fallbackName = "download.xlsx", options?: RequestOptions) => {
  const response = await request(url, { method: "GET" }, options);
  const fileName = extractFileName(
    response.headers.get("Content-Disposition") ?? "",
    fallbackName,
  );
  const blob = await response.blob();
  return { blob, fileName };
};

const postBlob = async (
  url: string,
  body: unknown,
  fallbackName = "工资表.xlsx",
  options?: RequestOptions,
) => {
  const response = await request(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    options,
  );
  const fileName = extractFileName(
    response.headers.get("Content-Disposition") ?? "",
    fallbackName,
  );
  const blob = await response.blob();
  return { blob, fileName };
};

export const http = { get, post, postForm, getBlob, postBlob };
