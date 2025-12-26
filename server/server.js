const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5001;

// CORS configuration for production
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        // Allow localhost for development
        if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
            return callback(null, true);
        }

        // Allow your Netlify domain
        if (origin.includes('netlify.app')) {
            return callback(null, true);
        }

        callback(new Error('Not allowed by CORS'));
    },
    credentials: true
};

app.use(cors(corsOptions));
app.use(bodyParser.json({ limit: '100mb' })); // Increase limit for large history files

// Root
app.get('/', (req, res) => {
    res.send('Heat Load Calculator API is running.');
});

// Ping
app.get('/api/ping', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- User API ---

// Register
app.post('/api/register', (req, res) => {
    const { username, password, full_name, mobile, email, location } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    const sql = 'INSERT INTO users (username, password, full_name, mobile, email, location) VALUES (?, ?, ?, ?, ?, ?)';
    db.run(sql, [username, password, full_name, mobile, email, location], function (err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: 'Username already exists.' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'User registered successfully.', userId: this.lastID });
    });
});

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.get(sql, [username, password], (err, row) => {
        console.log(`Login attempt for ${username}: ${row ? 'Success' : 'Fail'}`);
        if (row) console.log(`User data from DB: is_admin=${row.is_admin}, status=${row.status}`);
        if (err) {
            console.error('Login DB error:', err);
            return res.status(500).json({ error: err.message });
        }
        if (row) {
            if (row.status === 'disabled') {
                return res.status(403).json({ error: 'This account has been disabled. Please contact the administrator.' });
            }
            res.json({
                message: 'Login successful.',
                user: {
                    id: row.id,
                    username: row.username,
                    full_name: row.full_name,
                    mobile: row.mobile,
                    email: row.email,
                    location: row.location,
                    status: row.status,
                    is_admin: row.is_admin
                }
            });
        } else {
            res.status(401).json({ error: 'Invalid credentials.' });
        }
    });
});

// Forgot Password (Verify User)
app.post('/api/forgot-password', (req, res) => {
    const { username, mobile } = req.body;
    console.log(`Forgot Password request for ${username} (mobile: ${mobile})`);
    const sql = 'SELECT * FROM users WHERE username = ? AND mobile = ?';
    db.get(sql, [username, mobile], (err, row) => {
        if (err) {
            console.error('Forgot password DB error:', err);
            return res.status(500).json({ error: err.message });
        }
        if (row) {
            res.json({ success: true, message: 'Identity verified.' });
        } else {
            res.status(404).json({ error: 'User not found or mobile number mismatch.' });
        }
    });
});

// Reset Password
app.post('/api/reset-password', (req, res) => {
    const { username, newPassword } = req.body;
    const sql = 'UPDATE users SET password = ? WHERE username = ?';
    db.run(sql, [newPassword, username], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Password reset successfully.' });
    });
});

// List Users (Admin Only)
app.get('/api/users', (req, res) => {
    const sql = 'SELECT id, username, full_name, mobile, email, status, is_admin FROM users';
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Toggle User Status (Admin Only)
app.post('/api/users/toggle-status', (req, res) => {
    const { userId, newStatus } = req.body;
    const sql = 'UPDATE users SET status = ? WHERE id = ?';
    db.run(sql, [newStatus, userId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `User status updated to ${newStatus}.` });
    });
});

// --- History API ---

// Get User History
app.get('/api/history/:userId', (req, res) => {
    const sql = 'SELECT * FROM history WHERE user_id = ? ORDER BY timestamp DESC';
    db.all(sql, [req.params.userId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        // Parse the JSON string back to object
        const history = rows.map(row => ({
            ...JSON.parse(row.data),
            db_id: row.id,
            project_name: row.project_name, // Include the project name from the DB column
            status: row.status || 'Completed'
        }));
        res.json(history);
    });
});

// Get Global History (Admin Only)
app.get('/api/admin/history', (req, res) => {
    const sql = `
        SELECT history.*, users.username as owner_name 
        FROM history 
        JOIN users ON history.user_id = users.id 
        ORDER BY history.timestamp DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        const history = rows.map(row => ({
            ...JSON.parse(row.data),
            db_id: row.id,
            project_name: row.project_name,
            status: row.status || 'Completed',
            owner_name: row.owner_name
        }));
        res.json(history);
    });
});

// Save History
app.post('/api/history', (req, res) => {
    const { userId, project_name, historyData, status } = req.body;

    // We store the entire history object as a JSON string for flexibility
    const dataString = JSON.stringify(historyData);
    const projectStatus = status || 'Completed';

    const sql = 'INSERT INTO history (user_id, project_name, data, status) VALUES (?, ?, ?, ?)';
    db.run(sql, [userId, project_name, dataString, projectStatus], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'History saved.', id: this.lastID });
    });
});

// Delete History Item
app.delete('/api/history/:id', (req, res) => {
    const sql = 'DELETE FROM history WHERE id = ?';
    db.run(sql, [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Deleted' });
    });
});

// Clear All History for User
app.delete('/api/history/clear/:userId', (req, res) => {
    const sql = 'DELETE FROM history WHERE user_id = ?';
    db.run(sql, [req.params.userId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'History cleared' });
    });
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
