import { Link, Outlet } from "react-router-dom";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          ✅ Todo App
        </Link>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
