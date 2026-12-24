const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('equipment.db');
db.exec(`
    CREATE TABLE IF NOT EXIsTS equipment(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available' CHECK(status IN('Available','In Use','Maintenance','Faulty')),
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
`);
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    username TEXT PRIMARY KEY,
    password_hash TEXT NOT NULL
  )
`);
try {
    db.exec("ALTER TABLE users ADD COLUMN name TEXT NOT NULL DEFAULT ''");
} catch { }
module.exports = db;