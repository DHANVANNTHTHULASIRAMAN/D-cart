export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

// Small fetch wrapper: JSON in/out, optional bearer token, readable errors.
export async function api(path, { method = 'GET', body, token } = {}) {
  let res
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Please make sure the backend is running.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw Object.assign(new Error(data.message || 'Something went wrong'), { status: res.status })
  }
  return data
}
