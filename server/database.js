const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database (creates file if not exists)
const dbPath = path.resolve(__dirname, 'heatload.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

// Initialize Tables
db.serialize(() => {
    // Users Table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        full_name TEXT,
        mobile TEXT,
        email TEXT,
        location TEXT,
        status TEXT DEFAULT 'active',
        is_admin INTEGER DEFAULT 0
    )`);

    // Add missing columns to users if they don't exist (Migration)
    db.all("PRAGMA table_info(users)", (err, rows) => {
        if (!err && rows) {
            const columns = rows.map(r => r.name);
            if (!columns.includes('full_name')) db.run("ALTER TABLE users ADD COLUMN full_name TEXT");
            if (!columns.includes('mobile')) db.run("ALTER TABLE users ADD COLUMN mobile TEXT");
            if (!columns.includes('email')) db.run("ALTER TABLE users ADD COLUMN email TEXT");
            if (!columns.includes('location')) db.run("ALTER TABLE users ADD COLUMN location TEXT");
            if (!columns.includes('status')) db.run("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'");
            if (!columns.includes('is_admin')) db.run("ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0");
        }
    });

    // Calculation History Table
    db.run(`CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        project_name TEXT,
        data TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'Completed',
        FOREIGN KEY(user_id) REFERENCES users(id)
    )`);

    // Migration for history status
    db.all("PRAGMA table_info(history)", (err, rows) => {
        if (!err && rows) {
            const columns = rows.map(r => r.name);
            if (!columns.includes('status')) db.run("ALTER TABLE history ADD COLUMN status TEXT DEFAULT 'Completed'");
        }
    });
});

module.exports = db;
