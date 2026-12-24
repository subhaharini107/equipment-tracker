# Equipment Tracker

A full-stack app to add, edit, delete and list equipment, with live updates in every open tab.

## Tech stack
React (Vite), Node.js, Express, SQLite (node:sqlite), WebSockets (ws)

## Features
- Add, edit, delete and list equipment
- Live updates using WebSockets
- Status counts
- Sign up and login with hashed passwords

## Setup
Requires Node.js 22.13 or newer.

Terminal 1 (server):
```
npm install
npm run dev
```

Terminal 2 (UI):
```
cd client
npm install
npm run dev
```

Open http://localhost:5173 and sign up.

## API
| Method | URL | Purpose |
|---|---|---|
| POST | /api/signup | Create account |
| POST | /api/login | Get token |
| GET | /api/equipment | List |
| POST | /api/equipment | Add |
| PUT | /api/equipment/:id | Edit |
| DELETE | /api/equipment/:id | Delete |

Equipment APIs need `Authorization: Bearer <token>`.

## Database
- equipment: id, name, type, status, updated_at
- users: username, password_hash, name

## Limitations
- Login tokens are lost when the server restarts
- The UI doesn't reconnect automatically if the WebSocket drops
- Docker setup is not included