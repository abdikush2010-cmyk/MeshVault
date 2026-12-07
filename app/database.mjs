import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let db;
export function accounts(){
  if(db)return db;
  const dir=process.env.MESHVAULT_ACCOUNTS_DIR || join(process.cwd(),'.meshvault','accounts');
  mkdirSync(dir,{recursive:true});
  db=new DatabaseSync(join(dir,'accounts.sqlite'));
  db.exec(`
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, salt TEXT NOT NULL, password TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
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
      mime TEXT NOT NULL,
      data BLOB NOT NULL
    );
    CREATE INDEX IF NOT EXISTS review_media_product ON review_media(product_id,user_id);
    CREATE TABLE IF NOT EXISTS login_limits (email TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL);
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_changes (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS product_images (
      id TEXT PRIMARY KEY, product_id TEXT NOT NULL UNIQUE, mime TEXT NOT NULL, data BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS support_messages (
      id INTEGER PRIMARY KEY, ticket_id TEXT NOT NULL, sender TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS support_messages_ticket ON support_messages(ticket_id,id);
    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
      sender TEXT NOT NULL CHECK(sender IN ('staff','customer')),
      body TEXT NOT NULL, created_at TEXT NOT NULL, legacy_key TEXT UNIQUE
    );
    CREATE INDEX IF NOT EXISTS chat_messages_user ON chat_messages(user_id,id);
    CREATE TABLE IF NOT EXISTS chat_closed (
      user_id TEXT PRIMARY KEY REFERENCES users(id), through_id INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS chat_read (
      user_id TEXT PRIMARY KEY REFERENCES users(id), last_id INTEGER NOT NULL
    );
  `);
  db.exec('BEGIN IMMEDIATE');
  try {
    const columns=new Set(db.prepare('PRAGMA table_info(users)').all().map(column=>column.name));
    if(!columns.has('phone'))db.exec("ALTER TABLE users ADD COLUMN phone TEXT NOT NULL DEFAULT ''");
    if(!columns.has('role'))db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'customer'");
    if(!columns.has('password_scheme'))db.exec("ALTER TABLE users ADD COLUMN password_scheme TEXT NOT NULL DEFAULT 'scrypt'");
    db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');db.close();db=undefined;throw error;}
  return db;
}

