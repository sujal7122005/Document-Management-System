import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiSuccess } from '../models/api.model';
import { DashboardSummary } from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/dashboard`;

  getSummary(): Observable<ApiSuccess<DashboardSummary>> {
    return this.http.get<ApiSuccess<DashboardSummary>>(`${this.baseUrl}/summary`);
  }
}
