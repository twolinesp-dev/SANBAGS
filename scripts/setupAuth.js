const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

function isPasswordStrong(password) {
  const minLength = 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return password.length >= minLength && hasUppercase && hasLowercase && hasNumber && hasSymbol;
}

async function setup() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'auth.db');
  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      two_factor_secret TEXT,
      two_factor_enabled INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ip TEXT NOT NULL,
      username TEXT,
      attempts INTEGER DEFAULT 0,
      lockout_until INTEGER,
      created_at INTEGER DEFAULT (cast(strftime('%s','now') as int)),
      updated_at INTEGER DEFAULT (cast(strftime('%s','now') as int))
    );
    
    CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_username ON rate_limits(ip, username);
  `);

  console.log("Database and tables initialized.");

  const insertUser = db.prepare('INSERT OR REPLACE INTO users (username, password_hash, role) VALUES (?, ?, ?)');

  const defaultUsers = [
    { username: 'admin', password: 'AdminUser@2026!', role: 'admin' },
    { username: 'messages', password: 'MessagesUser@2026!', role: 'messages' }
  ];

  for (const user of defaultUsers) {
    if (!isPasswordStrong(user.password)) {
      console.error(`Password for ${user.username} is not strong enough.`);
      process.exit(1);
    }
    
    // Auto salting with salt rounds = 10
    const hash = await bcrypt.hash(user.password, 10);
    insertUser.run(user.username, hash, user.role);
    console.log(`User ${user.username} created/updated with strong default password.`);
  }

  console.log("Setup complete. You can login with:");
  console.log("admin / AdminUser@2026!");
  console.log("messages / MessagesUser@2026!");
}

setup().catch(console.error);
