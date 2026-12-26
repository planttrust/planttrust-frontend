/**
 * The one way the frontend talks to the backend. For browser code (client components and event
 * handlers): requests go to /api/... on the frontend's own address, and the Next.js proxy in
 * next.config.ts forwards them to Express. The browser attaches the httpOnly login cookie itself.
 */

/** The backend's standard error format (see planttrust-backend src/shared/errors.ts). */
interface ApiErrorBody {
  error?: { code?: string; message?: string; details?: unknown };
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
    /** Seconds to wait before trying again, from the Retry-After header (429 responses). */
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Retry-After is either a number of seconds or a date. */
export function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  if (/^\d+$/.test(value.trim())) return Number(value);
  const at = Date.parse(value);
  return Number.isNaN(at) ? undefined : Math.max(0, Math.ceil((at - Date.now()) / 1000));
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, signal }: RequestOptions = {},
): Promise<T> {
  const isForm = body instanceof FormData;
  const headers: Record<string, string> = {};
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      credentials: 'same-origin',
      signal,
    });
  } catch (err) {
    throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the server. Is the backend running?', err);
  }

  const data: unknown = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw errorFrom(res.status, data, res.headers.get('Retry-After'));
  return data as T;
}

/** An ApiError from a failed response's status, JSON body and Retry-After header. */
function errorFrom(status: number, data: unknown, retryAfter: string | null): ApiError {
  const e = (data as ApiErrorBody | null)?.error;
  return new ApiError(
    status,
    e?.code ?? 'HTTP_ERROR',
    e?.message ?? `Request failed (${status})`,
    e?.details,
    parseRetryAfter(retryAfter),
  );
}

/**
 * POSTs a form with a file and reports how much has been sent (0 to 1). fetch can't report upload
 * progress, so this uses XMLHttpRequest. Errors are the same ApiError as apiRequest's.
 */
export function apiUpload<T>(
  path: string,
  form: FormData,
  onProgress?: (fraction: number) => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', path); // same address as the page, so the browser sends the login cookie
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.onload = () => {
      let data: unknown = null;
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        // not JSON: treated like an empty body
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data as T);
      else reject(errorFrom(xhr.status, data, xhr.getResponseHeader('Retry-After')));
    };
    xhr.onerror = () => {
      reject(new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the server. Is the backend running?'));
    };
    xhr.send(form);
  });
}
