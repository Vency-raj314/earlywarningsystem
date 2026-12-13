# EduPulse

EduPulse uses the existing React/Vite frontend with an Express API, MySQL persistence, and server-side sessions. Tables are created with `CREATE TABLE IF NOT EXISTS`; existing database records are not dropped.

## Requirements and setup

Install Node.js and MySQL Server. Create the MySQL database once if it does not already exist:

```sql
CREATE DATABASE `Early Warning System`;
```

Copy `.env.example` to `.env`, retain the existing configured MySQL password in `DB_PASSWORD`, and set `SESSION_SECRET` to a random secret of at least 32 characters. Defaults are `localhost:3306`, user `root`, database `Early Warning System`, and API port `3001`. `.env` is excluded from Git.

```sh
npm install
npm run dev
```

Open http://localhost:5173. `npm run dev` starts Express and Vite; Vite proxies `/api` requests to port 3001. The server exits with a clear connection error if MySQL or the configured database is unavailable.

Passwords are hashed with bcryptjs. Login state is stored in MySQL-backed `express-session` records and sent using an HTTP-only, SameSite=Lax cookie (Secure in production). The session lasts eight hours. Registration does not automatically sign in the new account.

## API

- `GET /api/health` — API health check.
- `POST /api/auth/register` — register with `fullName`, `email`, and `password`.
- `POST /api/auth/login` — authenticate and create a server-side session.
- `GET /api/auth/session` — return current user or `401`.
- `POST /api/auth/logout` — destroy the server-side session and clear its cookie.
- All non-auth API endpoints below require an active session.
- `GET /api/students` — list students.
- `POST /api/students` — add a student; body accepts `Name`, `Roll Number`, `Email`, `Course`, `Attendance`, and `Marks`.
- `PUT /api/students/:id` — update those fields and recalculate risk.
- `DELETE /api/students/:id` — delete a student and dependent alerts.
- `GET /api/dashboard` — total, risk counts, average attendance/marks, and active alert count.
- `GET /api/risk` — students ordered by calculated risk.
- `GET /api/alerts?status=active` — list alerts (status filter optional).
- `POST /api/alerts` — create an alert with `studentId`, `risk`, and `message`.
- `PATCH /api/alerts/:id` — set `status` to `active` or `resolved`.
- `DELETE /api/alerts/:id` — delete an alert.
- `GET /api/analytics` — student chart rows and aggregate statistics.

High and medium risk student records create or update an active alert; moving a student to low risk resolves their active alert. Risk rules are the existing frontend rules: high when attendance is below 65 or marks below 50; medium when attendance is below 75 or marks below 65; otherwise low.

## Project layout

- `server/index.js` — Express server startup and error handling.
- `server/db.js` — dotenv configuration, MySQL connection pool, schema initialization.
- `server/routes/api.js` — dashboard, alerts, risk, and analytics routes.
- `server/controllers/students.js` — parameterized student CRUD and risk calculations.
- `server/schema.sql` — non-destructive table definitions.
- `server/routes/auth.js` — registration, login, session check, and logout.
- `src/api.js` — frontend API client; React dashboard and student pages load persisted API data.
