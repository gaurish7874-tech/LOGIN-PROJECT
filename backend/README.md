# Login Backend (MVC + MongoDB)

Express backend with MongoDB (Mongoose), bcrypt password hashing, and JWT authentication.

## Setup

1. Copy `.env.example` to `.env` and set your values:
   - `MONGODB_URI` – e.g. `mongodb://localhost:27017/login_db`
   - `JWT_SECRET` – strong secret for signing tokens

2. Install and run:
   ```bash
   cd backend
   npm install
   npm start
   ```

3. **MongoDB**: Ensure MongoDB is running locally (or use Atlas URI). Database and `users` collection are created automatically on first use.

## Verifying data in MongoDB Compass

- Connect to `mongodb://localhost:27017`.
- Open database `login_db` (created on first request).
- Collection: `users`. Each document has:
  - `_id`, `email`, `password` (bcrypt hash), `createdAt`, `updatedAt`.

## API

| Method | Route | Body | Description |
|--------|--------|------|-------------|
| POST | `/api/auth/register` | `{ "email", "password" }` | Register; returns JWT |
| POST | `/api/auth/login` | `{ "email", "password" }` | Login; returns JWT |
| GET | `/api/auth/me` | Header: `Authorization: Bearer <token>` | Current user (protected) |

Responses use `status` and `message` (errors) or `token` / `user` (success).
