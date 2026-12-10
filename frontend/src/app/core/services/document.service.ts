import { HttpClient, HttpEvent, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiSuccess, PaginationMeta } from '../models/api.model';
import {
  DocumentItem,
  DocumentPreviewPayload,
  DocumentQuery,
  UpdateDocumentPayload,
} from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/documents`;

  buildListParams(query: DocumentQuery): HttpParams {
    let params = new HttpParams();
    const trimmedSearch = query.search?.trim();
    if (trimmedSearch) {
      params = params.set('search', trimmedSearch);
    }
    if (query.category) {
      params = params.set('category', query.category);
    }
    if (query.mine) {
      params = params.set('mine', 'true');
    }
    if (query.sort) {
      params = params.set('sort', query.sort);
    }
    if (query.page !== undefined) {
      params = params.set('page', String(query.page));
    }
    if (query.limit !== undefined) {
      params = params.set('limit', String(query.limit));
    }
    return params;
  }

  list(query: DocumentQuery): Observable<ApiSuccess<DocumentItem[], PaginationMeta>> {
    const params = this.buildListParams(query);
    return this.http.get<ApiSuccess<DocumentItem[], PaginationMeta>>(this.baseUrl, { params });
  }

  getById(id: string): Observable<ApiSuccess<DocumentItem>> {
    return this.http.get<ApiSuccess<DocumentItem>>(`${this.baseUrl}/${id}`);
  }

  upload(formData: FormData): Observable<HttpEvent<ApiSuccess<DocumentItem>>> {
    return this.http.post<ApiSuccess<DocumentItem>>(this.baseUrl, formData, {
      reportProgress: true,
      observe: 'events',
    });
  }

  update(id: string, payload: UpdateDocumentPayload): Observable<ApiSuccess<DocumentItem>> {
    return this.http.patch<ApiSuccess<DocumentItem>>(`${this.baseUrl}/${id}`, payload);
  }

  remove(id: string): Observable<ApiSuccess<{ deleted: boolean }>> {
    return this.http.delete<ApiSuccess<{ deleted: boolean }>>(`${this.baseUrl}/${id}`);
  }

  bulkMove(ids: string[], categoryId: string): Observable<ApiSuccess<{ modifiedCount: number }>> {
    return this.http.post<ApiSuccess<{ modifiedCount: number }>>(`${this.baseUrl}/bulk-move`, {
      ids,
      categoryId,
    });
  }

  bulkDelete(ids: string[]): Observable<ApiSuccess<{ deletedCount: number }>> {
    return this.http.post<ApiSuccess<{ deletedCount: number }>>(`${this.baseUrl}/bulk-delete`, {
      ids,
    });
  }

  download(id: string, inline = false): Observable<HttpResponse<Blob>> {
    const params = inline ? new HttpParams().set('inline', 'true') : undefined;
    return this.http.get(`${this.baseUrl}/${id}/download`, {
      params,
      responseType: 'blob',
      observe: 'response',
    });
  }

  getPreview(id: string): Observable<ApiSuccess<DocumentPreviewPayload>> {
    return this.http.get<ApiSuccess<DocumentPreviewPayload>>(`${this.baseUrl}/${id}/preview`);
  }
}
