CREATE TYPE priority_level AS ENUM ('high', 'medium', 'low');

CREATE TABLE IF NOT EXISTS todos (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(255)   NOT NULL,
    description TEXT           NOT NULL DEFAULT '',
    completed   BOOLEAN        NOT NULL DEFAULT FALSE,
    priority    priority_level NOT NULL DEFAULT 'medium',
    due_date    TIMESTAMPTZ,
    category_id INT REFERENCES categories(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_todos_title       ON todos USING gin(to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS idx_todos_completed   ON todos(completed);
CREATE INDEX IF NOT EXISTS idx_todos_category_id ON todos(category_id);
CREATE INDEX IF NOT EXISTS idx_todos_priority    ON todos(priority);
CREATE INDEX IF NOT EXISTS idx_todos_created_at  ON todos(created_at DESC);
