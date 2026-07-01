import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="page">
      <h1>404 — Page not found</h1>
      <Link to="/">← Back home</Link>
    </div>
  );
}
