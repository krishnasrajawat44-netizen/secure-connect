# Secure Connect and Communication Platform

A lab project using Node.js, Express, MongoDB, JWT, bcrypt, dotenv, Socket.IO and Node.js EventEmitter. No authentication or chat starter kit is used.

## 1. Requirements

- Node.js (LTS recommended)
- MongoDB running locally, or a MongoDB Atlas connection string
- VS Code

## 2. Setup

Open this folder in VS Code, then run:

```bash
npm install
```

Copy `.env.example` to a new file named `.env`. Set `MONGODB_URI` and replace `JWT_SECRET` with a long random secret.

For local MongoDB, the example URI is:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/secure_connect
```

Start the server:

```bash
npm start
```

Open http://localhost:3000 for the chat test page.

## 3. API testing in Postman

### Signup
`POST http://localhost:3000/api/auth/signup`

Body -> raw -> JSON:

```json
{
  "name": "Krishna",
  "email": "krishna@example.com",
  "password": "test1234"
}
```

### Login
`POST http://localhost:3000/api/auth/login`

```json
{
  "email": "krishna@example.com",
  "password": "test1234"
}
```

Copy the `token` from the response.

### Protected profile
`GET http://localhost:3000/api/auth/me`

Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Notes API

All note routes require the Authorization header above.

| Method | URL | Body |
|---|---|---|
| GET | `/api/notes` | None |
| POST | `/api/notes` | `{"title":"Lab work","content":"Complete Unit 4"}` |
| PUT | `/api/notes/NOTE_ID` | `{"title":"Updated title","content":"Updated content"}` |
| DELETE | `/api/notes/NOTE_ID` | None |

Without a token, notes routes return `401 Unauthorized`. Users can only access their own notes.

### RBAC demonstration

The signup endpoint always creates a normal `user`; it deliberately does not accept a role from public input. To demonstrate the admin route, change a test user's `role` field to `admin` in MongoDB Compass. Then log in again and use:

`GET http://localhost:3000/api/notes/admin/all`

A normal user receives `403 Forbidden`.

## 4. Real-time chat

1. Sign up and log in through Postman.
2. Open `http://localhost:3000` in two browser tabs.
3. Paste a valid JWT token in each tab and click **Connect to chat**.
4. Send a message in one tab. It appears in both tabs.
5. Socket.IO checks the JWT during connection.

## 5. EventEmitter

The server emits:
- `userRegistered` after successful registration
- `chatMessage` after a chat message is broadcast

Check the VS Code terminal for EventEmitter logs.

## 6. Important security notes

- Passwords are stored as bcrypt hashes, never plain text.
- JWT secret and database URI are stored in `.env`.
- `.env` is excluded by `.gitignore`.
- Notes are scoped to the authenticated user.
- Socket.IO connections require a valid JWT.
- This is a classroom demonstration, not a production-ready deployment. Production systems should also add rate limiting, stricter input validation, HTTPS, logging controls and token revocation strategy.
