CREATE TABLE IF NOT EXISTS categories (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL UNIQUE,
    color      VARCHAR(20)  NOT NULL DEFAULT '#3B82F6',
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);

INSERT INTO categories (name, color) VALUES
    ('Work',     '#3B82F6'),
    ('Personal', '#10B981'),
    ('Shopping', '#F59E0B'),
    ('Health',   '#EF4444')
ON CONFLICT (name) DO NOTHING;
