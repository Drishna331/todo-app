const BASE_URL = "/api/todos";
const STORAGE_KEY = "todo-app-demo-items";
const isStaticDemo =
  typeof window !== "undefined" && !(["localhost", "127.0.0.1"].includes(window.location.hostname));

function now() {
  return new Date().toISOString();
}

function seedTodos() {
  return [
    {
      id: "demo-1",
      title: "Review assignment requirements",
      notes: "Frontend has list and detail pages. Backend has CRUD APIs.",
      priority: "high",
      dueDate: null,
      completed: false,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: "demo-2",
      title: "Open todo detail page",
      notes: "Click this todo title to view /todo?id=demo-2.",
      priority: "medium",
      dueDate: null,
      completed: false,
      createdAt: now(),
      updatedAt: now(),
    },
  ];
}

function readDemoTodos() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  const initial = seedTodos();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function writeDemoTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function demoResponse(value) {
  return Promise.resolve(value);
}

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function getTodos(params = {}) {
  if (isStaticDemo) {
    let todos = readDemoTodos();
    if (params.completed !== undefined) {
      todos = todos.filter((todo) => todo.completed === (params.completed === "true"));
    }
    if (params.priority) {
      todos = todos.filter((todo) => todo.priority === params.priority);
    }
    if (params.q) {
      const needle = params.q.toLowerCase();
      todos = todos.filter(
        (todo) =>
          todo.title.toLowerCase().includes(needle) ||
          (todo.notes || "").toLowerCase().includes(needle)
      );
    }
    return demoResponse(todos);
  }

  const qs = new URLSearchParams(params).toString();
  return fetch(`${BASE_URL}${qs ? `?${qs}` : ""}`).then(handle);
}

export function getTodo(id) {
  if (isStaticDemo) {
    const todo = readDemoTodos().find((item) => item.id === id);
    return todo ? demoResponse(todo) : Promise.reject(new Error("Todo not found"));
  }
  return fetch(`${BASE_URL}/${id}`).then(handle);
}

export function createTodo(payload) {
  if (isStaticDemo) {
    const todos = readDemoTodos();
    const todo = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: payload.title.trim(),
      notes: payload.notes || "",
      priority: payload.priority || "medium",
      dueDate: payload.dueDate || null,
      completed: false,
      createdAt: now(),
      updatedAt: now(),
    };
    writeDemoTodos([todo, ...todos]);
    return demoResponse(todo);
  }

  return fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then(handle);
}

export function updateTodo(id, payload) {
  if (isStaticDemo) {
    const todos = readDemoTodos();
    const index = todos.findIndex((todo) => todo.id === id);
    if (index === -1) return Promise.reject(new Error("Todo not found"));
    todos[index] = { ...todos[index], ...payload, updatedAt: now() };
    writeDemoTodos(todos);
    return demoResponse(todos[index]);
  }

  return fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then(handle);
}

export function toggleTodo(id) {
  if (isStaticDemo) {
    const todos = readDemoTodos();
    const index = todos.findIndex((todo) => todo.id === id);
    if (index === -1) return Promise.reject(new Error("Todo not found"));
    todos[index] = {
      ...todos[index],
      completed: !todos[index].completed,
      updatedAt: now(),
    };
    writeDemoTodos(todos);
    return demoResponse(todos[index]);
  }

  return fetch(`${BASE_URL}/${id}/toggle`, { method: "PATCH" }).then(handle);
}

export function deleteTodo(id) {
  if (isStaticDemo) {
    const todos = readDemoTodos();
    const todo = todos.find((item) => item.id === id);
    if (!todo) return Promise.reject(new Error("Todo not found"));
    writeDemoTodos(todos.filter((item) => item.id !== id));
    return demoResponse(todo);
  }

  return fetch(`${BASE_URL}/${id}`, { method: "DELETE" }).then(handle);
}
