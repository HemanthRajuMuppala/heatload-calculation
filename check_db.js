const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'server', 'heatload.db');
const db = new sqlite3.Database(dbPath);

db.all("PRAGMA table_info(users)", [], (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log('Columns in users table:');
        rows.forEach(r => console.log(`- ${r.name} (${r.type})`));
    }
    db.close();
});
