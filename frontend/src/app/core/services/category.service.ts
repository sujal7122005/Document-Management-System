import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiSuccess } from '../models/api.model';
import { Category, CategoryPayload } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/categories`;

  list(): Observable<ApiSuccess<Category[]>> {
    return this.http.get<ApiSuccess<Category[]>>(this.baseUrl);
  }

  create(payload: CategoryPayload): Observable<ApiSuccess<Category>> {
    return this.http.post<ApiSuccess<Category>>(this.baseUrl, payload);
  }

  update(id: string, payload: CategoryPayload): Observable<ApiSuccess<Category>> {
    return this.http.put<ApiSuccess<Category>>(`${this.baseUrl}/${id}`, payload);
  }

  remove(id: string): Observable<ApiSuccess<{ deleted: boolean }>> {
    return this.http.delete<ApiSuccess<{ deleted: boolean }>>(`${this.baseUrl}/${id}`);
  }
}
