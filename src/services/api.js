const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;

  let res;
  try {
    res = await fetch(BASE_URL + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("Network error", 0);
  }
  const json = await res.json().catch(() => null);

  // FHIR endpoints return the raw resource (no jSend wrapper)
  if (res.ok && json && json.resourceType) return json;

  if (!json || json.status !== "success") {
    // expired / revoked token: drop the session so the route guard sends the user to login
    if (res.status === 401 && token && !path.startsWith("/auth/login")) window.dispatchEvent(new Event("auth:expired"));
    throw new ApiError(json?.data?.message || json?.message || "Request failed", res.status, json?.data?.errors);
  }
  return json;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, "POST", body ?? {}),
  patch: (path, body) => request(path, "PATCH", body ?? {}),
  delete: (path) => request(path, "DELETE"),
};

// ?a=1&b=2 (skips empty values and "all")
export function qs(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all" && v !== "All") sp.set(k, v);
  });
  const s = sp.toString();
  return s ? "?" + s : "";
}
