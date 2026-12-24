const express = require('express');
const db = require('./db');
const { WebSocketServer } = require('ws');

const app = express();
app.use(express.json());
app.use(express.static('public'));

//to list all item
app.get('/equipment', (req, res) => {
    const items = db.prepare('SELECT * FROM equipment ORDER BY id').all();
    res.json(items);
});

const STATUSES = ['Available', 'In Use', 'Maintenance', 'Faulty'];
//add equipment
app.post('/equipment', (req, res) => {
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
app.put('/equipment/:id', (req, res) => {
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
app.delete('/equipment/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM equipment WHERE id = ?')
    .run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Equipment not found' });
  }
  broadcast();
  res.status(204).end();
});
const server=app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
})
const wss = new WebSocketServer({ server });
function broadcast() {
  for (const client of wss.clients) {
    if (client.readyState === 1) {  
      client.send(JSON.stringify({ type: 'changed' }));
    }
  }
}