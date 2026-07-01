import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getTodos, createTodo, toggleTodo, deleteTodo, updateTodo } from "../api/todos.js";

export default function TodoListPage() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // form state
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  // filter / search state
  const [filter, setFilter] = useState("all"); // all | active | completed
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await getTodos();
      setTodos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const newTodo = await createTodo({ title, notes, priority, dueDate: dueDate || null });
      setTodos((prev) => [newTodo, ...prev]);
      setTitle("");
      setNotes("");
      setPriority("medium");
      setDueDate("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id) {
    const updated = await toggleTodo(id);
    setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function handleDelete(id) {
    if (!confirm("Delete this todo?")) return;
    await deleteTodo(id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  }

  async function saveEdit(id) {
    if (!editTitle.trim()) return;
    const updated = await updateTodo(id, { title: editTitle });
    setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    setEditingId(null);
  }

  const visibleTodos = useMemo(() => {
    return todos
      .filter((t) => {
        if (filter === "active") return !t.completed;
        if (filter === "completed") return t.completed;
        return true;
      })
      .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
  }, [todos, filter, search]);

  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <div className="page">
      <h1>My Todos</h1>

      <form className="add-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search todos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search"
        />
        <div className="filters">
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <span className="count">{remaining} remaining</span>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">Error: {error}</p>}

      <ul className="todo-list">
        {visibleTodos.map((todo) => (
          <li key={todo.id} className={`todo-item priority-${todo.priority} ${todo.completed ? "done" : ""}`}>
            <input type="checkbox" checked={todo.completed} onChange={() => handleToggle(todo.id)} />

            {editingId === todo.id ? (
              <input
                className="edit-input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={() => saveEdit(todo.id)}
                onKeyDown={(e) => e.key === "Enter" && saveEdit(todo.id)}
                autoFocus
              />
            ) : (
              <Link to={`/todo?id=${todo.id}`} className="todo-title">
                {todo.title}
              </Link>
            )}

            {todo.dueDate && <span className="due-date">📅 {todo.dueDate}</span>}
            <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>

            <button onClick={() => startEdit(todo)} title="Rename">✏️</button>
            <button onClick={() => handleDelete(todo.id)} title="Delete">🗑️</button>
          </li>
        ))}
        {!loading && visibleTodos.length === 0 && <li className="empty">No todos match.</li>}
      </ul>
    </div>
  );
}
