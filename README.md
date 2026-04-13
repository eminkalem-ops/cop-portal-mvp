# COP Portal MVP

This is a starter full-stack MVP for a **COP simulation portal** with:

- 13 country users + 1 admin/presidency account
- role-based login
- country dashboard
- admin dashboard
- document distribution
- announcements
- 3-step bilateral meeting workflow:
  1. requesting country creates request
  2. target country approves/rejects
  3. admin gives final decision

## Suggested stack

- **Node.js + Express** for backend
- **Prisma + PostgreSQL** for database
- **Vanilla HTML/CSS/JS** for a lightweight first interface
- **Render** for backend hosting in the first free deployment stage

This keeps the MVP practical and fast to ship.

## Features included

### Country dashboard
- View assigned and global documents
- View announcements
- Create meeting requests
- Approve or reject incoming meeting requests as target country
- Track sent requests
- See confirmed meetings

### Admin dashboard
- View users
- Publish announcements
- Share document links globally or to selected countries
- Review meeting requests waiting for admin decision
- Confirm or reject meetings after target approval

## Meeting logic

A meeting is not final until all required steps are completed.

### Status flow
- `PENDING_TARGET_APPROVAL`
- `REJECTED_BY_TARGET`
- `PENDING_ADMIN_APPROVAL`
- `REJECTED_BY_ADMIN`
- `CONFIRMED`
- `CANCELLED`

### Slot protection
The backend checks that:
- a country cannot be in two active meetings in the same slot
- the target country cannot accept overlapping requests
- admin confirmation also rechecks conflicts before finalizing

## Local setup

1. Install dependencies
   ```bash
   npm install
   ```
2. Copy environment variables
   ```bash
   cp .env.example .env
   ```
3. Set a valid PostgreSQL `DATABASE_URL`
4. Run migrations
   ```bash
   npx prisma migrate dev --name init
   ```
5. Seed sample data
   ```bash
   npm run prisma:seed
   ```
6. Start the app
   ```bash
   npm run dev
   ```

## Seeded login credentials

All seeded users use the same password:

- password: `password123`

Examples:
- admin: `admin`
- country user: `usa`
- country user: `nigeria`

## Suggested next improvements

1. Replace document links with real file upload storage
2. Add event-day live updates module
3. Add audit logs
4. Add slot grid visualization per country
5. Add multi-event support
6. Add better session store for production
7. Add per-announcement audience targeting
8. Add manual admin override tools

## Render deployment notes

### Services
- Web service: Node app
- PostgreSQL: Render Postgres

### Environment variables
- `DATABASE_URL`
- `SESSION_SECRET`
- `NODE_ENV=production`
- `PORT` is managed by Render

### Start command
```bash
npm install && npx prisma migrate deploy && npm start
```

## Important note

This MVP is intentionally lean. The **backend workflow and role model** are the priority. The interface is simple by design so the project can be expanded later without rewriting the core logic.
