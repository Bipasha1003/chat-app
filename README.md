# Real-Time Chat App

A real-time chat application: React Native (Expo) frontend, Node.js + Express + Socket.io backend, PostgreSQL persistence via raw SQL (`pg`), hosted on Supabase.

## Tech Stack
- Frontend: React Native (Expo)
- Backend: Node.js, Express
- Real-time: Socket.io
- Database: PostgreSQL (Supabase), accessed via `pg` (no ORM)

## Project Structure
```
chat-app/
├── backend/
│   ├── src/
│   │   ├── routes/messages.js    # REST API: send + fetch messages
│   │   └── sockets/chatSocket.js # Socket.io: messages, typing, presence, status
│   ├── db.js                     # PostgreSQL connection pool
│   ├── initDb.js                 # Table creation / migration script
│   ├── server.js                 # Express + Socket.io entry point
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/MessageBubble.js
    │   ├── screens/ChatScreen.js
    │   └── services/{api.js, socket.js, config.js}
    └── App.js
```

## Prerequisites
- Node.js 18+
- A PostgreSQL database (this project uses Supabase)
- Expo Go app on your phone, for testing without a full native build

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:
```
DATABASE_URL="postgresql://<user>:<password>@<host>:6543/postgres"
PORT=4000
```
(Use Supabase's pooled connection string — Project Settings → Database → Connection string → Transaction mode, port 6543.)

Create/update the database table:
```bash
node initDb.js
```

Start the server:
```bash
node server.js
```
You should see `Server running on port 4000`. Verify it's alive:
```bash
curl http://localhost:4000/health
```

## Frontend Setup

```bash
cd frontend
npm install
```

Open `src/services/config.js` and set `API_BASE_URL` to your computer's LAN IP — **not** `localhost`, since a physical phone can't reach your laptop's localhost:
```js
export const API_BASE_URL = 'http://192.168.1.5:4000'; // your actual IP
```
Find your IP with `ipconfig` (Windows) or `ifconfig` (Mac/Linux).

Start Expo:
```bash
npx expo start
```
Scan the QR code with Expo Go on your phone (same Wi-Fi network as your laptop), or press `w` to open in a browser.

## Environment Variables

| Variable       | Location                          | Description                                   |
|----------------|-------------------------------------|------------------------------------------------|
| `DATABASE_URL` | `backend/.env`                     | Supabase PostgreSQL pooled connection string    |
| `PORT`         | `backend/.env`                     | Backend server port (default 4000)              |
| `API_BASE_URL` | `frontend/src/services/config.js`  | Backend URL the app connects to                 |

## Features Implemented

**Core requirements**
- Send / receive messages instantly via Socket.io
- Chat history persisted in PostgreSQL and loaded on refresh
- Message timestamps
- REST API: `GET /api/messages`, `POST /api/messages`
- Graceful error handling on both API calls and socket events

**Bonus features**
- Username-based dummy login
- Typing indicator ("X is typing...")
- Online/offline presence (shows currently connected users)
- Message read/delivered status (ticks: single grey = sent, double grey = delivered, double blue = read)
- Message persistence in PostgreSQL (Supabase)

**Not implemented**
- Live backend deployment (Render/Railway) — see below for how to do this yourself if needed
- Private/multi-room chat (single shared room only)

## Design Decisions
- **Persistence flow**: every sent message is saved via REST (`POST /api/messages`) first, then broadcast over Socket.io. The DB write is the source of truth; the socket is purely the live-delivery layer, so a message is never lost due to a dropped connection.
- **Broadcast, not emit-to-self**: the sender adds their own message to local state immediately after a successful POST. The socket only pushes to *other* connected clients (`socket.broadcast.emit`), avoiding duplicate messages on the sender's own screen.
- **Read/delivered status in a single shared room**: since there's one chat room with no per-conversation concept, a message is marked `delivered` as soon as another client's socket receives it, and `read` as soon as that client has the chat screen open (which is always, since it's the only screen). This mirrors how group-chat read receipts behave in apps like WhatsApp.
- **PostgreSQL via raw SQL (`pg`)**, no ORM: a single-table schema doesn't need an ORM's overhead; raw SQL keeps the queries simple and explicit.
- **Dummy username login**: no real authentication — a username is captured client-side on app launch and used as the `sender` field, satisfying the login bonus without building full auth in the available time.

## Assumptions
- Single shared chat room — all users see the same message stream (no 1:1 or multi-room support).
- No message editing or deletion.
- Usernames are not unique-enforced; two users could pick the same name.
- The backend must be reachable from the phone's network (same Wi-Fi, tunnel, or a deployed URL) — Expo Go cannot reach `localhost` on the dev machine.

## Submission Checklist
- [ ] GitHub repo pushed with this structure
- [ ] APK built via `npx eas build -p android --profile preview` (requires a free Expo/EAS account) — or a screen recording if the APK isn't feasible in time
- [ ] Google Drive link with the APK or recording
- [ ] This README included
