import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ServiceRequest {
  id: string;
  title: string;
  team: string;
  status: 'open' | 'in_progress' | 'waiting_approval' | 'done';
  effortHours: number;
  openedDaysAgo: number;
}

export interface Summary {
  totalRequests: number;
  byStatus: Record<string, number>;
  totalEffortHours: number;
  busiestTeam: string;
}

export interface DayCount {
  day: string;
  opened: number;
}

/** All data access for the dashboard lives in this one service. */
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:3000/api';

  summary(): Observable<Summary> {
    return this.http.get<Summary>(`${this.base}/summary`);
  }

  weekly(): Observable<DayCount[]> {
    return this.http.get<DayCount[]>(`${this.base}/weekly`);
  }

  requests(status?: string): Observable<ServiceRequest[]> {
    const query = status ? `?status=${status}` : '';
    return this.http.get<ServiceRequest[]>(`${this.base}/requests${query}`);
  }
}
