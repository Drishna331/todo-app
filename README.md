# Todo Application

A full-stack todo app built for the Ziptrip technical assignment (Challenge 2).

- **Frontend:** React (multi-page, via `react-router-dom` — not a single "SPA view", it has two real routes: a list page and a detail page).
- **Backend:** Node.js + Express, exposing a CRUD REST API.
- **Storage:** flat JSON file (`backend/db.json`), created automatically on first run. (Swappable for a real DB — see "Notes" below.)

## Project structure

```
todo-app/
├── backend/
│   ├── server.js        # Express app + CRUD routes
│   ├── package.json
│   └── db.json          # auto-created data file (JSON array of todos)
└── frontend/
    ├── src/
    │   ├── main.jsx          # router setup
    │   ├── App.jsx           # shell/layout with nav
    │   ├── index.css
    │   ├── api/todos.js      # fetch wrapper for the backend API
    │   └── pages/
    │       ├── TodoListPage.jsx    # "/"      – list, add, search, filter, edit, delete, toggle
    │       ├── TodoDetailPage.jsx  # "/todo?id=<id>" – single todo view/edit
    │       └── NotFoundPage.jsx    # 404 fallback
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Running it locally

**Backend** (http://localhost:4000):
```bash
cd backend
npm install
npm start
```

**Frontend** (http://localhost:5173):
```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api/*` requests to `http://localhost:4000`, so no CORS config is needed in dev (CORS is still enabled server-side for flexibility).

## Pages / Features

### 1. Todo List Page (`/`)
- Add a new todo (title, optional notes, priority, optional due date).
- Mark a todo complete/incomplete via checkbox (calls `PATCH /api/todos/:id/toggle`).
- Inline rename (click the ✏️ icon, edit, blur or press Enter to save).
- Delete a todo (with confirmation).
- Live client-side search box (filters by title).
- Filter tabs: All / Active / Completed.
- "N remaining" counter for incomplete todos.
- Priority badge (low/medium/high) with color coding, and a due-date chip when set.
- Clicking a todo's title navigates to its detail page.

### 2. Todo Detail Page (`/todo?id=<id>`)
- Reads the todo's id from the **query parameter** `id`, as required by the assignment.
- Displays status, priority, due date, created/updated timestamps.
- Editable notes field with a "Save notes" action.
- Toggle complete/active from the detail view.
- Delete the todo from the detail view (redirects back to the list).
- Handles missing/invalid id gracefully with an inline error state.

### 3. 404 Page
- Catch-all route for unmatched paths, with a link back home.

## Backend API

Base URL: `http://localhost:4000/api/todos`

| Method | Route                     | Description                                              |
|--------|----------------------------|------------------------------------------------------------|
| GET    | `/api/todos`               | List todos. Optional query params: `completed=true|false`, `priority=low|medium|high`, `q=<search text>` |
| GET    | `/api/todos/:id`           | Get a single todo                                          |
| POST   | `/api/todos`                | Create a todo. Body: `{ title, notes?, priority?, dueDate? }` |
| PUT    | `/api/todos/:id`           | Update a todo (partial update supported)                   |
| PATCH  | `/api/todos/:id/toggle`    | Flip the `completed` flag                                  |
| DELETE | `/api/todos/:id`           | Delete a todo                                               |
| GET    | `/api/health`               | Health check                                                |

**Todo object shape:**
```json
{
  "id": "uuid",
  "title": "string",
  "notes": "string",
  "priority": "low | medium | high",
  "dueDate": "YYYY-MM-DD or null",
  "completed": false,
  "createdAt": "ISO timestamp",
  "updatedAt": "ISO timestamp"
}
```

## Notes / possible extensions

- Swapping `db.json` for SQLite/Postgres/Mongo only requires changing `readDB`/`writeDB` in `server.js` — the route handlers are storage-agnostic.
- Could add: due-date sorting, drag-and-drop reordering, tags/categories, user auth + per-user todo lists, optimistic UI updates.
