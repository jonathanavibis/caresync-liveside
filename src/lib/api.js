export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Unified fetch helper routing through Next.js /api/* rewrites with httpOnly cookies.
 */
export async function apiFetch(path, options = {}) {
  const { headers = {}, body, ...rest } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const res = await fetch(path.startsWith('/api') ? path : `/api${path}`, {
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: isFormData ? body : body && typeof body !== 'string' ? JSON.stringify(body) : body,
    ...rest,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message =
      (typeof data === 'object' && data?.message) || `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status, typeof data === 'object' ? data?.details : null);
  }

  return data;
}
