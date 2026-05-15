# Industrix Todo App

A full-stack todo list application built with Go, React (TypeScript), PostgreSQL, and Docker.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Backend   | Go 1.21, Gin, GORM                      |
| Database  | PostgreSQL 16                           |
| Frontend  | React 18, TypeScript, Ant Design, Vite  |
| Container | Docker, Docker Compose                  |

---

## Quick Start (Docker — Recommended)

**Prerequisites:** Docker & Docker Compose installed.

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd industrix-todo

# 2. Start all services (DB + Backend + Frontend)
docker-compose up --build

# 3. Open the app
open http://localhost:3000
# API available at http://localhost:8080
```

That's it. Docker handles the database, migrations, and seeding automatically.

---

## Local Development (Without Docker)

### Prerequisites
- Go 1.21+
- Node.js 20+
- PostgreSQL 16 running locally

### Backend Setup

```bash
cd backend

# Install dependencies
go mod download

# Create .env file
cp .env.example .env
# Edit .env with your DB credentials if different from defaults

# Run the server (auto-migrates DB and seeds categories)
go run ./cmd/server
# Server runs on http://localhost:8080
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies /api to localhost:8080)
npm run dev
# App runs on http://localhost:3000
```

### Running Tests

```bash
cd backend
go test ./tests/... -v
```

---

## Project Structure

```
industrix-todo/
├── backend/
│   ├── cmd/server/         # main.go — entrypoint
│   ├── internal/
│   │   ├── config/         # DB connection, env loading
│   │   ├── handler/        # HTTP handlers (Gin)
│   │   ├── service/        # Business logic
│   │   ├── repository/     # Database queries (GORM)
│   │   └── model/          # Structs, DTOs
│   ├── migrations/         # SQL up/down migration files
│   └── tests/              # Unit tests
├── frontend/
│   └── src/
│       ├── components/     # React components
│       ├── context/        # React Context (global state)
│       ├── services/       # API calls (axios)
│       └── types/          # TypeScript interfaces
└── docker-compose.yml
```

---

## API Documentation

Base URL: `http://localhost:8080/api`

### Todos

| Method | Endpoint                | Description                    |
|--------|-------------------------|--------------------------------|
| GET    | /todos                  | List todos (pagination + filter)|
| POST   | /todos                  | Create todo                    |
| GET    | /todos/:id              | Get single todo                |
| PUT    | /todos/:id              | Update todo                    |
| DELETE | /todos/:id              | Delete todo                    |
| PATCH  | /todos/:id/complete     | Toggle completion status       |

**GET /api/todos — Query Parameters**

| Param       | Type    | Description                           |
|-------------|---------|---------------------------------------|
| page        | int     | Page number (default: 1)              |
| limit       | int     | Items per page (default: 10, max: 100)|
| search      | string  | Search by title (ILIKE)               |
| completed   | bool    | Filter by completion status           |
| priority    | string  | Filter: high / medium / low           |
| category_id | int     | Filter by category                    |
| sort_by     | string  | Field to sort (default: created_at)   |
| sort_order  | string  | asc / desc (default: desc)            |

**Example Response:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Complete coding challenge",
      "description": "Build a full-stack todo application",
      "completed": false,
      "priority": "high",
      "due_date": "2024-08-03T23:59:59Z",
      "category_id": 1,
      "category": { "id": 1, "name": "Work", "color": "#3B82F6" },
      "created_at": "2024-07-31T10:00:00Z",
      "updated_at": "2024-07-31T10:00:00Z"
    }
  ],
  "pagination": {
    "current_page": 1,
    "per_page": 10,
    "total": 25,
    "total_pages": 3
  }
}
```

**POST /api/todos — Request Body:**
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "medium",
  "category_id": 3,
  "due_date": "2024-08-01T18:00:00Z"
}
```

### Categories

| Method | Endpoint          | Description         |
|--------|-------------------|---------------------|
| GET    | /categories       | List all categories |
| POST   | /categories       | Create category     |
| GET    | /categories/:id   | Get category        |
| PUT    | /categories/:id   | Update category     |
| DELETE | /categories/:id   | Delete category     |

**POST /api/categories — Request Body:**
```json
{
  "name": "Study",
  "color": "#8B5CF6"
}
```

### Health Check

```
GET /health → { "status": "ok" }
```

---

## Technical Questions

### Database Design

**1. What database tables did you create and why?**

Two tables:

**`categories`** — Stores todo categories.
- `id` (serial PK), `name` (unique, VARCHAR 100), `color` (VARCHAR 20), timestamps.
- Unique constraint on `name` prevents duplicate categories.

**`todos`** — Stores the actual todo items.
- `id`, `title` (VARCHAR 255, required), `description` (TEXT), `completed` (BOOL, default false), `priority` (ENUM: high/medium/low), `due_date` (nullable TIMESTAMPTZ), `category_id` (FK → categories, SET NULL on delete), timestamps.
- Foreign key with `ON DELETE SET NULL` means deleting a category doesn't delete its todos — they become uncategorized instead.

**Why this structure?** The challenge specifies todos with optional category assignment. Two tables with a nullable FK is the simplest correct design. A third "todo_categories" junction table would be overkill for a one-category-per-todo requirement.

**2. How did you handle pagination and filtering?**

Pagination uses `OFFSET/LIMIT` computed from `page` and `limit` query params:
```sql
SELECT * FROM todos WHERE ... ORDER BY created_at DESC LIMIT 10 OFFSET 0;
```
Total count is fetched in a separate `COUNT(*)` query on the same filtered dataset before applying LIMIT/OFFSET. `total_pages = ceil(total / limit)`.

Filters are appended dynamically in GORM:
```go
query.Where("title ILIKE ?", "%search%")
query.Where("completed = ?", true)
query.Where("priority = ?", "high")
query.Where("category_id = ?", 1)
```

**Indexes added:**
- `idx_todos_created_at DESC` — for default sort performance
- `idx_todos_completed` — for status filter
- `idx_todos_category_id` — for category filter  
- `idx_todos_priority` — for priority filter
- GIN index on `to_tsvector(title)` — for full-text search (ILIKE fallback used for simplicity)

---

### Technical Decisions

**3. How did you implement responsive design?**

Used Ant Design's `Row`/`Col` grid system with `xs`, `sm`, `md`, `lg` breakpoints (576px, 768px, 992px, 1200px). The table uses `responsive: ['sm']` and `responsive: ['md']` on columns to hide less critical columns on smaller screens (priority hidden on mobile, category+due_date hidden on tablet). The header button labels are hidden on screens under 480px using `.hide-mobile` CSS class. Stats cards use `Col xs={8}` so they always show as a 3-column row regardless of screen size.

**4. How did you structure your React components?**

```
App
└── ConfigProvider (Ant Design theme)
    └── AppProvider (React Context)
        └── AppLayout
            ├── Header (nav buttons)
            ├── Stats Row (total/completed/pending)
            ├── Card
            │   ├── TodoFilters (search, status, priority, category dropdowns)
            │   └── TodoList (Ant Design Table + pagination)
            │       └── TodoForm (Modal — edit)
            ├── TodoForm (Modal — create, from header button)
            └── CategoryManager (Modal — category CRUD)
```

State is managed centrally in `AppContext` using `useReducer`. All components consume state via `useApp()` hook. Pagination and filter state live in Context so any component can trigger a refetch with updated params via `fetchTodos({ page: 2 })`.

**5. What backend architecture did you choose and why?**

3-layer architecture: **Handler → Service → Repository**.

- **Handler** (`internal/handler/`) — parses HTTP request, validates binding, calls service, returns JSON response. No business logic here.
- **Service** (`internal/service/`) — business logic: validates cross-entity rules (does the category exist?), sets defaults, orchestrates repository calls.
- **Repository** (`internal/repository/`) — all database queries via GORM. Services never touch the DB directly.

This separation means services are testable without a real DB (mocks implement repository interfaces), and handlers stay thin and consistent.

Routes are grouped in `main.go` under `/api/todos` and `/api/categories`. Error handling returns appropriate HTTP status codes (400 for validation, 404 for not found, 409 for conflicts, 500 for unexpected errors) with a consistent `{ "error": "...", "message": "..." }` JSON shape.

**6. How did you handle data validation?**

Validation happens at both layers:

**Frontend** — Ant Design Form with `rules` prevents submitting empty titles, enforces max lengths, and marks required fields. This gives instant feedback without a network round-trip.

**Backend** — Gin's `ShouldBindJSON` with struct tags (`binding:"required,min=1,max=255"`) validates on every request. Service layer adds business-rule validation (duplicate category names, existence checks for FK references). This ensures the API is safe even if called directly via curl or Postman.

The approach: frontend for UX, backend for correctness. Never trust the client alone.

---

### Testing & Quality

**7. What did you choose to unit test and why?**

Tested the **Service layer** because it contains all business logic and is the highest-value target. Used interface-based mock repositories so tests run without a database.

Tests cover:
- `TodoService`: Create (success, default priority, valid category, invalid category), GetByID not found, Update (success, not found), Delete (success, not found), ToggleComplete, GetAll pagination
- `CategoryService`: Create (success, duplicate name), Delete not found

Edge cases considered: missing entities (404 scenarios), duplicate names (409), default values when omitted, pagination math (total pages calculation).

**8. If you had more time, what would you improve?**

- **Authentication** — JWT-based auth so todos are user-scoped
- **Real full-text search** — use PostgreSQL `tsvector` properly instead of ILIKE
- **Optimistic UI updates** — toggle completion instantly in UI before API confirms
- **Due date notifications** — highlight overdue todos in red
- **Drag-and-drop reordering** — manual priority ordering within a list
- **Integration tests** — test the full HTTP stack with a test DB using `testcontainers-go`
- **CI/CD pipeline** — GitHub Actions to run tests and build Docker image on push
- **Cursor-based pagination** — more efficient than OFFSET for large datasets
