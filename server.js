const express = require('express');
const db = require('./db');
const { WebSocketServer } = require('ws');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const crypto = require('crypto');
const tokens = new Set();
const hash = (password, salt) => crypto.scryptSync(password, salt, 32).toString('hex');

app.post('/api/signup', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    if (!name || !username || password.length < 6) {
        return res.status(400).json({ error: 'Enter name, username and a password of 6+ characters' });
    }
    if (db.prepare('SELECT 1 FROM users WHERE username = ?').get(username)) {
        return res.status(409).json({ error: 'Username already taken' });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    db.prepare('INSERT INTO users (username, password_hash, name) VALUES (?, ?, ?)')
        .run(username, `${salt}:${hash(password, salt)}`, name);
    res.status(201).json({ message: 'Account created' });
});

app.post('/api/login', (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    const [salt, saved] = user ? user.password_hash.split(':') : [];
    if (!user || hash(password, salt) !== saved) {
        return res.status(401).json({ error: 'Wrong username or password' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    tokens.add(token);
    res.json({ token, name: user.name });
});
// every equipment API now needs a valid token
app.use('/api/equipment', (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!tokens.has(token)) return res.status(401).json({ error: 'Please log in' });
    next();
});

//to list all item
app.get('/api/equipment', (req, res) => {
    const items = db.prepare('SELECT * FROM equipment ORDER BY id').all();
    res.json(items);
});

const STATUSES = ['Available', 'In Use', 'Maintenance', 'Faulty'];
//add equipment
app.post('/api/equipment', (req, res) => {
    const { name, type, status = 'Available' } = req.body || {};
    if (!name?.trim() || !type?.trim()) {
        return res.status(400).json({ error: 'Name and type are required' });
    }
    if (!STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid Status' });
    }
    const result = db.prepare('INSERT INTO equipment(name,type,status) VALUES (?,?,?)')
        .run(name.trim(), type.trim(), status);
    const item = db.prepare('SELECT * FROM equipment WHERE id=?')
        .get(result.lastInsertRowid);
    broadcast();
    res.status(201).json(item);
})
//edit items
app.put('/api/equipment/:id', (req, res) => {
    const { name, type, status } = req.body || {};
    if (!name?.trim() || !type?.trim()) {
        return res.status(400).json({ error: 'Name and type are required' });
    }
    if (!STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid Status' });
    }
    const result = db.prepare(`UPDATE equipment SET name=?,type=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`)
        .run(name.trim(), type.trim(), status, req.params.id);
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Equipment not found' });
    }
    const item = db.prepare('SELECT * FROM equipment WHERE id = ?').get(req.params.id);
    broadcast();
    res.json(item);
})
//delete item
app.delete('/api/equipment/:id', (req, res) => {
    const result = db
        .prepare('DELETE FROM equipment WHERE id = ?')
        .run(req.params.id);
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Equipment not found' });
    }
    broadcast();
    res.status(204).end();
});
const server = app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
})
const wss = new WebSocketServer({ server });
wss.on('connection', (ws, req) => {
    const token = new URL(req.url, 'http://localhost').searchParams.get('token');
    if (!tokens.has(token)) ws.close();
});
function broadcast() {
    for (const client of wss.clients) {
        if (client.readyState === 1) {
            client.send(JSON.stringify({ type: 'changed' }));
        }
    }
}