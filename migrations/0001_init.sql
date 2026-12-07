CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  salt TEXT NOT NULL,
  password TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer',
  password_scheme TEXT NOT NULL DEFAULT 'pbkdf2'
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  product_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id),
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(product_id,user_id)
);

CREATE TABLE IF NOT EXISTS review_media (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  mime TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS review_media_product ON review_media(product_id,user_id);

CREATE TABLE IF NOT EXISTS login_limits (
  email TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS product_changes (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS product_images (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL UNIQUE,
  mime TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS support_messages (
  id INTEGER PRIMARY KEY,
  ticket_id TEXT NOT NULL,
  sender TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS support_messages_ticket ON support_messages(ticket_id,id);

CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  sender TEXT NOT NULL CHECK(sender IN ('staff','customer')),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  legacy_key TEXT UNIQUE
);

CREATE INDEX IF NOT EXISTS chat_messages_user ON chat_messages(user_id,id);

CREATE TABLE IF NOT EXISTS chat_closed (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  through_id INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_read (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  last_id INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);
