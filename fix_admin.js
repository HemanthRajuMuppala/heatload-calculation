const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'server', 'heatload.db');
const db = new sqlite3.Database(dbPath);

console.log('--- RELIABLE Database Migration and Admin Fix ---');

db.serialize(() => {
    // 1. Add "status" column
    db.run("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'", (err) => {
        if (err && !err.message.includes('duplicate column name')) {
            console.error('Error adding status:', err.message);
        } else {
            console.log('Column "status" verified/added.');
        }
    });

    // 2. Add "is_admin" column
    db.run("ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0", (err) => {
        if (err && !err.message.includes('duplicate column name')) {
            console.error('Error adding is_admin:', err.message);
        } else {
            console.log('Column "is_admin" verified/added.');
        }
    });

    // 3. Set hemanth as Admin
    console.log('Setting user "hemanth" as admin...');
    db.run("UPDATE users SET is_admin = 1, status = 'active' WHERE username = 'hemanth'", function (err) {
        if (err) {
            console.error('Error updating account:', err.message);
        } else if (this.changes > 0) {
            console.log('SUCCESS: "hemanth" is now an Admin.');
        } else {
            console.log('User "hemanth" not found in database. Please register first.');
        }
    });
});

setTimeout(() => db.close(), 2000);
