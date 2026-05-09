CREATE TABLE IF NOT EXISTS items (
  id   SERIAL PRIMARY KEY,
  title TEXT NOT NULL
);

INSERT INTO items (title) VALUES
  ('Notebook'),
  ('Water bottle'),
  ('USB cable'),
  ('Desk lamp');
