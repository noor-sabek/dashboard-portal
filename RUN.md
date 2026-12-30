# How to run — Dashboard Portal

You need **Node.js version 22 or newer**. The project has two parts:
an API and a web page. You run each one in its own terminal window.
Both must be running at the same time.

## Step 1 — Start the API (terminal 1)

Open a terminal, go to this project's `api` folder, and start it:

```bash
cd dashboard-portal/api
node server.ts
```

You should see: `Dashboard API listening on http://localhost:3000`.
Leave this terminal open.

Quick check (optional): open http://localhost:3000/api/summary in a
browser — you should see numbers in JSON format.

## Step 2 — Start the web page (terminal 2)

Open a **second** terminal, go to the `web` folder:

```bash
cd dashboard-portal/web
```

Install the libraries (only the first time):

```bash
npm install
```

Start the page:

```bash
npm start
```

## Step 3 — Open the dashboard

Go to http://localhost:4200 in your browser.

You will see the summary cards, the weekly chart, and the requests
table. Try the **Status** filter above the table.

## Stopping

Press `Ctrl+C` in each terminal.

## If something goes wrong

- **The page shows "Could not reach the API"** — the API (Step 1) is
  not running. Start it and refresh the page.
- **`npm start` fails the first time** — run `npm install` once more,
  then `npm start` again.
