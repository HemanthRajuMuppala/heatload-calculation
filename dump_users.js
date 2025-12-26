const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'server', 'heatload.db');
const db = new sqlite3.Database(dbPath);

console.log('--- Current Users in Database ---');

db.all("SELECT id, username, full_name, mobile, email, is_admin, status FROM users", [], (err, rows) => {
    if (err) {
        console.error('Error reading users:', err.message);
    } else {
        console.log(JSON.stringify(rows, null, 2));
    }
    db.close();
});
