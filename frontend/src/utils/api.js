/**
 * Thin wrapper around fetch for non-RTK-Query calls
 * (e.g. coupon validation called directly inside a component)
 */
const BASE_URL = '/api/v1';

const request = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();

  if (!res.ok) {
    const err = new Error(data?.message || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
};

export const api = {
  get:    (path, params) => {
    const qs = params
      ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null)).toString()
      : '';
    return request(`${path}${qs}`);
  },
  post:   (path, body)  => request(path, { method: 'POST',   body }),
  put:    (path, body)  => request(path, { method: 'PUT',    body }),
  patch:  (path, body)  => request(path, { method: 'PATCH',  body }),
  delete: (path)        => request(path, { method: 'DELETE' }),
};

export default api;
