import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ActivityItem, ActivityQuery } from '../models/activity.model';
import { ApiSuccess, PaginationMeta } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class ActivityService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/activity`;

  list(query: ActivityQuery): Observable<ApiSuccess<ActivityItem[], PaginationMeta>> {
    let params = new HttpParams();
    if (query.action) {
      params = params.set('action', query.action);
    }
    if (query.page !== undefined) {
      params = params.set('page', String(query.page));
    }
    if (query.limit !== undefined) {
      params = params.set('limit', String(query.limit));
    }
    return this.http.get<ApiSuccess<ActivityItem[], PaginationMeta>>(this.baseUrl, { params });
  }
}

