# Lemar – Call Center Management (backend)
Zero-dependency Node 22+ API using the built-in `node:sqlite`. All calls are **simulated**; no telephony, audio or recording.

## Run
```
cp .env.example .env   # optional
npm run demo           # local demo with the accounts below, http://localhost:3000
npm start              # real use: no demo accounts, admin login from the environment
npm test               # integration tests
```
The database file (`DB_PATH`, default `./lemar.db`) is created on first start and persists across restarts when the disk does. Render's free plan has no permanent disk, so data there is lost on restarts and deploys.

## Admin login
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 characters or more) in the environment. The account is created or updated each time the server starts. Never commit the password.

## Demo accounts (`npm run demo` only; switched off everywhere else)
| Role | Email | Password |
|---|---|---|
| Admin | admin@lemar.demo | Admin123! |
| Supervisor | super@lemar.demo | Super123! |
| Agent | agent@lemar.demo / agent2@lemar.demo | Agent123! |

## API (`/api/v1`, JSON, errors as `{error:{code,message,details}}`)
Auth: `POST /auth/login`, `POST /auth/logout`, `GET /me` (HttpOnly SameSite=Lax cookie session; passwords hashed with scrypt; login rate-limited).
Customers: `GET/POST /customers`, `GET/PATCH /customers/:id` (duplicates return 409 `DUPLICATE`; resend with `force:true`).
Calls: `GET/POST /calls` (`?q&direction&status&from&to&sort&page&pageSize&format=csv`), `GET /calls/active`, `GET /calls/:id`, `POST /calls/:id/{answer|miss|cancel|hold|resume|mute|unmute|end}` (`end` needs `disposition`). Invalid transitions return 409.
Tickets: `GET/POST /tickets`, `GET/PATCH /tickets/:number`, `POST /tickets/:number/notes`. Only supervisors/admins reassign; resolving requires `resolutionNotes`.
Users: `GET/POST /users`, `PATCH /users/:id`. Others: `GET /notifications`, `POST /notifications/read`, `GET /activity` (admin), `GET /analytics/overview?from&to`, `GET /health`.

## Metric definitions
Average call duration = mean `duration_sec` of Completed calls with answered and ended timestamps (hold time excluded; 0 if none). Resolution rate = resolved+closed / total tickets (0 if none). Avg resolution time = mean(resolved_at − created_at) in hours. Missed = status Missed. All timestamps are stored in UTC.

## Integration with the game module
Use the REST API only. Never read the SQLite file. Recommended: one deployment, two separately maintained modules. Set `CORS_ORIGIN` to the game frontend origin if it is served separately. Module-to-module auth is not implemented yet; plan is a service API key header checked by middleware.

## Known limitations
- `lemar-ui-prototype.html` is the original browser-only prototype, kept for reference.
- No Prisma/Zod/Express (no package registry access here); migrations are idempotent `CREATE IF NOT EXISTS`. PostgreSQL migration means swapping the data layer in `server.js`.
- No follow-up reminders, CSRF tokens (SameSite cookies only), or reports CSV beyond calls.

## Frontend (React + TypeScript + Vite + Tailwind + Recharts)
```
npm run demo                   # terminal 1: API on :3000
cd frontend && npm install && npm run dev   # terminal 2: UI on http://localhost:5173 (proxies /api to :3000)
```
Pages: public home page (`src/home`, words and links in `src/home/content.ts`), login, dashboard (date filter, charts, quick actions), customers, call workspace, call history (filters, pagination, CSV), tickets, agents (admin/supervisor), activity log (admin). Navigation is state-based (no router dependency).
