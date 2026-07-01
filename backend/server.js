const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 4000;
const DB_FILE = path.join(__dirname, "db.json");

app.use(cors());
app.use(express.json());

// ---------- tiny file-based "database" helpers ----------
function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ todos: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ---------- routes ----------

// GET /api/todos - list all todos. Supports ?completed=true|false and ?priority=low|medium|high filters
app.get("/api/todos", (req, res) => {
  const { completed, priority, q } = req.query;
  let { todos } = readDB();

  if (completed !== undefined) {
    const flag = completed === "true";
    todos = todos.filter((t) => t.completed === flag);
  }
  if (priority) {
    todos = todos.filter((t) => t.priority === priority);
  }
  if (q) {
    const needle = q.toLowerCase();
    todos = todos.filter(
      (t) =>
        t.title.toLowerCase().includes(needle) ||
        (t.notes || "").toLowerCase().includes(needle)
    );
  }
  res.json(todos);
});

// GET /api/todos/:id - single todo
app.get("/api/todos/:id", (req, res) => {
  const { todos } = readDB();
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
});

// POST /api/todos - create
app.post("/api/todos", (req, res) => {
  const { title, notes, priority, dueDate } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: "title is required" });
  }

  const db = readDB();
  const newTodo = {
    id: uuidv4(),
    title: title.trim(),
    notes: notes || "",
    priority: priority || "medium", // low | medium | high
    dueDate: dueDate || null,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.todos.unshift(newTodo);
  writeDB(db);
  res.status(201).json(newTodo);
});

// PUT /api/todos/:id - update (full or partial)
app.put("/api/todos/:id", (req, res) => {
  const db = readDB();
  const idx = db.todos.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Todo not found" });

  const { title, notes, priority, dueDate, completed } = req.body;
  const existing = db.todos[idx];

  db.todos[idx] = {
    ...existing,
    title: title !== undefined ? title : existing.title,
    notes: notes !== undefined ? notes : existing.notes,
    priority: priority !== undefined ? priority : existing.priority,
    dueDate: dueDate !== undefined ? dueDate : existing.dueDate,
    completed: completed !== undefined ? completed : existing.completed,
    updatedAt: new Date().toISOString(),
  };

  writeDB(db);
  res.json(db.todos[idx]);
});

// PATCH /api/todos/:id/toggle - convenience endpoint to flip completed state
app.patch("/api/todos/:id/toggle", (req, res) => {
  const db = readDB();
  const idx = db.todos.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Todo not found" });

  db.todos[idx].completed = !db.todos[idx].completed;
  db.todos[idx].updatedAt = new Date().toISOString();
  writeDB(db);
  res.json(db.todos[idx]);
});

// DELETE /api/todos/:id
app.delete("/api/todos/:id", (req, res) => {
  const db = readDB();
  const idx = db.todos.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Todo not found" });

  const [removed] = db.todos.splice(idx, 1);
  writeDB(db);
  res.json(removed);
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Todo API listening on http://localhost:${PORT}`);
});
