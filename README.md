# Taskbito

Task management dashboard: weekly calendar, daily task lists, monthly and yearly goals, reports.

## Run locally

```bash
npm run install:all
cp server/.env.example server/.env
npm run db:reset
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:3000/api

## Structure

- `client/` – web app
- `server/` – REST API and database
