import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AnalyticsSummary } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly http = inject(HttpClient);

  summary() {
    return this.http.get<AnalyticsSummary[]>(`${environment.apiUrl}/analytics/summary`);
  }
}
