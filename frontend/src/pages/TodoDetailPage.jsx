import { useEffect, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { getTodo, updateTodo, deleteTodo, toggleTodo } from "../api/todos.js";

export default function TodoDetailPage() {
  // This page receives the todo id via a query parameter: /todo?id=<id>
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const navigate = useNavigate();

  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) {
      setError("No todo id supplied in the URL (?id=...)");
      setLoading(false);
      return;
    }
    getTodo(id)
      .then((data) => {
        setTodo(data);
        setNotes(data.notes || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSaveNotes() {
    const updated = await updateTodo(id, { notes });
    setTodo(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  async function handleToggle() {
    const updated = await toggleTodo(id);
    setTodo(updated);
  }

  async function handleDelete() {
    if (!confirm("Delete this todo?")) return;
    await deleteTodo(id);
    navigate("/");
  }

  if (loading) return <div className="page">Loading...</div>;
  if (error) return <div className="page"><p className="error">{error}</p><Link to="/">← Back</Link></div>;
  if (!todo) return <div className="page">Todo not found. <Link to="/">← Back</Link></div>;

  return (
    <div className="page detail-page">
      <Link to="/" className="back-link">← Back to list</Link>
      <h1>{todo.title}</h1>

      <div className="meta-grid">
        <div><strong>Status:</strong> {todo.completed ? "✅ Completed" : "⏳ Active"}</div>
        <div><strong>Priority:</strong> <span className={`badge badge-${todo.priority}`}>{todo.priority}</span></div>
        <div><strong>Due date:</strong> {todo.dueDate || "—"}</div>
        <div><strong>Created:</strong> {new Date(todo.createdAt).toLocaleString()}</div>
        <div><strong>Last updated:</strong> {new Date(todo.updatedAt).toLocaleString()}</div>
      </div>

      <label className="notes-label">
        Notes
        <textarea
          rows={6}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add extra details about this todo..."
        />
      </label>

      <div className="actions">
        <button onClick={handleSaveNotes}>Save notes</button>
        {saved && <span className="saved-msg">Saved!</span>}
        <button onClick={handleToggle}>
          {todo.completed ? "Mark as active" : "Mark as complete"}
        </button>
        <button className="danger" onClick={handleDelete}>Delete todo</button>
      </div>
    </div>
  );
}
