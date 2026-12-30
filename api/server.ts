/**
 * dashboard-portal API — a tiny Node.js HTTP API (no dependencies)
 * serving demo operations data to the Angular dashboard.
 *
 * Endpoints:
 *   GET /api/health    -> { status: "ok" }
 *   GET /api/summary   -> counts by status, total effort, busiest team
 *   GET /api/requests  -> all demo requests (filter: ?status=done)
 *   GET /api/weekly    -> requests opened per weekday, for the chart
 *
 * Run:  node server.ts     (listens on http://localhost:3000)
 */

import { readFileSync } from "node:fs";
import { createServer } from "node:http";

interface ServiceRequest {
  id: string;
  title: string;
  team: string;
  status: "open" | "in_progress" | "waiting_approval" | "done";
  effortHours: number;
  openedDaysAgo: number;
}

const requests: ServiceRequest[] = JSON.parse(
  readFileSync(new URL("./data/requests.json", import.meta.url), "utf-8"),
);

const PORT = 3000;

function summary() {
  const byStatus: Record<string, number> = {};
  const byTeam: Record<string, number> = {};
  let totalEffort = 0;
  for (const r of requests) {
    byStatus[r.status] = (byStatus[r.status] ?? 0) + 1;
    byTeam[r.team] = (byTeam[r.team] ?? 0) + 1;
    totalEffort += r.effortHours;
  }
  const busiestTeam = Object.entries(byTeam).sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    totalRequests: requests.length,
    byStatus,
    totalEffortHours: totalEffort,
    busiestTeam,
  };
}

function weekly() {
  // Requests opened per weekday over the last 7 days, oldest first.
  const days = ["6 days ago", "5 days ago", "4 days ago", "3 days ago",
                "2 days ago", "Yesterday", "Today"];
  return days.map((label, i) => ({
    day: label,
    opened: requests.filter((r) => r.openedDaysAgo === 6 - i).length,
  }));
}

const server = createServer((req, res) => {
  // Demo CORS: the Angular dev server runs on a different port.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const send = (code: number, body: unknown) => {
    res.statusCode = code;
    res.end(JSON.stringify(body));
  };

  if (url.pathname === "/api/health") return send(200, { status: "ok" });
  if (url.pathname === "/api/summary") return send(200, summary());
  if (url.pathname === "/api/weekly") return send(200, weekly());
  if (url.pathname === "/api/requests") {
    const status = url.searchParams.get("status");
    const list = status ? requests.filter((r) => r.status === status) : requests;
    return send(200, list);
  }
  return send(404, { error: "Not found", path: url.pathname });
});

server.listen(PORT, () => {
  console.log(`Dashboard API listening on http://localhost:${PORT}`);
  console.log("Try: /api/summary  /api/requests  /api/weekly");
});
