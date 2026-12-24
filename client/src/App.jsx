import { useEffect, useState } from 'react';

const STATUSES = ['Available', 'In Use', 'Maintenance', 'Faulty'];
const EMPTY = { name: '', type: '', status: 'Available' };

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null); // null = adding
  const [error, setError] = useState('');

  async function load() {
    const res = await fetch('/equipment');
    setItems(await res.json());
  }

  useEffect(() => {
    load();
    const ws = new WebSocket('ws://localhost:3000');
    ws.onmessage = load;
    return () => ws.close();
  }, []);

  function reset() {
    setForm(EMPTY);
    setEditId(null);
    setError('');
  }

  async function save(e) {
    e.preventDefault(); // stop page reload
    const res = await fetch(editId ? `/equipment/${editId}` : '/equipment', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (!res.ok) return setError((await res.json()).error);
    reset();
    load();
  }

  function edit(item) {
    setEditId(item.id);
    setForm({ name: item.name, type: item.type, status: item.status });
  }

  async function remove(id) {
    if (!window.confirm('Delete this equipment?')) return;
    await fetch(`/equipment/${id}`, { method: 'DELETE' });
    load();
  }

  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <main>
      <h1>Equipment Tracker</h1>

      <form onSubmit={save}>
        <input name="name" placeholder="Name" value={form.name} onChange={change} />
        <input name="type" placeholder="Type" value={form.type} onChange={change} />
        <select name="status" value={form.status} onChange={change}>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <button>{editId ? 'Update' : 'Add'}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
<div className="table-box">
      <table>
        <thead>
          <tr><th>Name</th><th>Type</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{item.type}</td>
              <td>
                <span className={'badge ' + item.status.replace(' ', '')}>{item.status}</span>
              </td>              <td>
                <button onClick={() => edit(item)}>Edit</button>
                <button onClick={() => remove(item.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </main>
  );
}