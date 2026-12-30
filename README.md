# Dashboard Portal

**A small full-stack operations dashboard: Angular front end + a zero-dependency Node API, over open demo data.**

One clear view of a team's service requests — summary cards, a weekly
chart, and a filterable status table — replacing scattered reports and
manual follow-ups.

![Angular](https://img.shields.io/badge/Angular-22-red) ![Node](https://img.shields.io/badge/node-22%2B-green) ![TypeScript](https://img.shields.io/badge/TypeScript-throughout-blue)

## What it shows

- **Summary cards** — total requests, done, waiting approval, total effort, busiest team
- **Weekly chart** — requests opened per day over the last 7 days (plain CSS bars, no chart library)
- **Requests table** — every request with team, status and effort, filterable by status
- **Friendly failure state** — if the API is down, the page says exactly how to start it

## Architecture

```
web/  (Angular 22, standalone components, signals)
  DashboardService ── HttpClient ──> http://localhost:3000/api/*
api/  (Node.js, TypeScript, zero dependencies)
  GET /api/summary    counts by status, total effort, busiest team
  GET /api/requests   all requests, optional ?status= filter
  GET /api/weekly     per-day counts for the chart
  GET /api/health
        |
  api/data/requests.json   (fictional demo data — no real data)
```

The split is the point: the front end knows nothing about the data
source, and the API knows nothing about the page. Either side can be
replaced (a real database, a Graph API, a different UI) without touching
the other.

## Tech stack

- **Front end:** Angular 22, standalone components, signals, `HttpClient` — one component, one service, no extra libraries
- **API:** Node.js 22+ running TypeScript directly, built-in `http` module only
- **Data:** a small JSON file of fictional service requests

## Project layout

| Path | What it is |
|---|---|
| `web/src/app/app.ts` | The dashboard component (cards, chart, table) |
| `web/src/app/dashboard.service.ts` | All API calls, in one place |
| `api/server.ts` | The whole API in one readable file |
| `api/data/requests.json` | Demo dataset |

## Quick start

See **[RUN.md](RUN.md)** — two terminals, two commands.

```bash
# terminal 1 — the API
cd api && node server.ts
# terminal 2 — the web app
cd web && npm install && npm start   # http://localhost:4200
```

## License

MIT
