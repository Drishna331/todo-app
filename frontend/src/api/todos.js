const BASE_URL = "/api/todos";

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function getTodos(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return fetch(`${BASE_URL}${qs ? `?${qs}` : ""}`).then(handle);
}

export function getTodo(id) {
  return fetch(`${BASE_URL}/${id}`).then(handle);
}

export function createTodo(payload) {
  return fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then(handle);
}

export function updateTodo(id, payload) {
  return fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then(handle);
}

export function toggleTodo(id) {
  return fetch(`${BASE_URL}/${id}/toggle`, { method: "PATCH" }).then(handle);
}

export function deleteTodo(id) {
  return fetch(`${BASE_URL}/${id}`, { method: "DELETE" }).then(handle);
}
