import { Component, OnInit, inject, signal } from '@angular/core';
import {
  DashboardService,
  DayCount,
  ServiceRequest,
  Summary,
} from './dashboard.service';

/**
 * Operations dashboard: one clear view of service-request status.
 * Summary cards, a weekly chart (plain CSS bars — no chart library),
 * and a filterable requests table. Data comes from the demo API.
 */
@Component({
  selector: 'app-root',
  template: `
    <main class="page">
      <h1>Team Operations Dashboard</h1>
      <p class="sub">Demo data · served by the dashboard-portal API</p>

      @if (error()) {
        <p class="error">
          Could not reach the API. Start it first: in the <code>api/</code>
          folder run <code>node server.ts</code>, then refresh this page.
        </p>
      }

      @if (summary(); as s) {
        <section class="cards">
          <div class="card">
            <span class="num">{{ s.totalRequests }}</span>
            <span class="label">Total requests</span>
          </div>
          <div class="card">
            <span class="num">{{ s.byStatus['done'] ?? 0 }}</span>
            <span class="label">Done</span>
          </div>
          <div class="card">
            <span class="num">{{ s.byStatus['waiting_approval'] ?? 0 }}</span>
            <span class="label">Waiting approval</span>
          </div>
          <div class="card">
            <span class="num">{{ s.totalEffortHours }}h</span>
            <span class="label">Total effort · busiest: {{ s.busiestTeam }}</span>
          </div>
        </section>
      }

      <section class="panel">
        <h2>Requests opened — last 7 days</h2>
        <div class="chart">
          @for (d of weekly(); track d.day) {
            <div class="bar-wrap">
              <div class="bar" [style.height.%]="barHeight(d)"></div>
              <span class="bar-num">{{ d.opened }}</span>
              <span class="bar-label">{{ d.day }}</span>
            </div>
          }
        </div>
      </section>

      <section class="panel">
        <h2>Requests</h2>
        <label>
          Status:
          <select (change)="onFilter($any($event.target).value)">
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="waiting_approval">Waiting approval</option>
            <option value="done">Done</option>
          </select>
        </label>
        <table>
          <thead>
            <tr><th>ID</th><th>Title</th><th>Team</th><th>Status</th><th>Effort</th></tr>
          </thead>
          <tbody>
            @for (r of requests(); track r.id) {
              <tr>
                <td>{{ r.id }}</td>
                <td>{{ r.title }}</td>
                <td>{{ r.team }}</td>
                <td><span class="badge" [class]="'st-' + r.status">{{ r.status }}</span></td>
                <td>{{ r.effortHours }}h</td>
              </tr>
            }
          </tbody>
        </table>
      </section>
    </main>
  `,
  styles: [`
    .page { font-family: system-ui, sans-serif; max-width: 960px; margin: 2rem auto; padding: 0 1rem; color: #1c2733; }
    .sub { color: #5a6b7a; margin-top: -0.5rem; }
    .error { background: #fdecea; border: 1px solid #f5c2c0; padding: 0.75rem 1rem; border-radius: 8px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin: 1.5rem 0; }
    .card { background: #f2f6fa; border: 1px solid #dde6ee; border-radius: 12px; padding: 1rem; display: flex; flex-direction: column; }
    .num { font-size: 1.9rem; font-weight: 700; }
    .label { color: #5a6b7a; font-size: 0.9rem; }
    .panel { background: #fff; border: 1px solid #dde6ee; border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1.5rem; }
    .chart { display: flex; align-items: flex-end; gap: 1rem; height: 180px; padding-top: 1rem; }
    .bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; }
    .bar { width: 60%; background: #4c72b0; border-radius: 6px 6px 0 0; min-height: 4px; }
    .bar-num { font-weight: 600; margin-top: 0.25rem; }
    .bar-label { color: #5a6b7a; font-size: 0.75rem; text-align: center; }
    table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
    th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid #eef2f6; }
    .badge { padding: 0.15rem 0.55rem; border-radius: 999px; font-size: 0.8rem; background: #eef2f6; }
    .st-done { background: #e2f4e5; }
    .st-waiting_approval { background: #fdf0d5; }
    .st-in_progress { background: #e0ecfb; }
  `],
})
export class App implements OnInit {
  private readonly data = inject(DashboardService);

  protected readonly summary = signal<Summary | null>(null);
  protected readonly weekly = signal<DayCount[]>([]);
  protected readonly requests = signal<ServiceRequest[]>([]);
  protected readonly error = signal(false);

  ngOnInit(): void {
    this.data.summary().subscribe({
      next: (s) => this.summary.set(s),
      error: () => this.error.set(true),
    });
    this.data.weekly().subscribe({ next: (w) => this.weekly.set(w) });
    this.loadRequests();
  }

  protected barHeight(d: DayCount): number {
    const max = Math.max(...this.weekly().map((x) => x.opened), 1);
    return Math.round((d.opened / max) * 100);
  }

  protected onFilter(status: string): void {
    this.loadRequests(status || undefined);
  }

  private loadRequests(status?: string): void {
    this.data.requests(status).subscribe({
      next: (r) => this.requests.set(r),
      error: () => this.error.set(true),
    });
  }
}
