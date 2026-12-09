import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, firstValueFrom, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiSuccess } from '../models/api.model';
import {
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
  UserStats,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  private readonly userSignal = signal<User | null>(null);
  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null);

  async initialize(): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.http.get<ApiSuccess<User>>(`${this.baseUrl}/me`),
      );
      this.userSignal.set(response.data);
    } catch {
      this.userSignal.set(null);
    }
  }

  login(payload: LoginPayload): Observable<ApiSuccess<User>> {
    return this.http.post<ApiSuccess<User>>(`${this.baseUrl}/login`, payload).pipe(
      tap((res) => {
        this.userSignal.set(res.data);
      }),
    );
  }

  register(payload: RegisterPayload): Observable<ApiSuccess<User>> {
    return this.http.post<ApiSuccess<User>>(`${this.baseUrl}/register`, payload).pipe(
      tap((res) => {
        this.userSignal.set(res.data);
      }),
    );
  }

  logout(): Observable<ApiSuccess<{ loggedOut: boolean }>> {
    return this.http.post<ApiSuccess<{ loggedOut: boolean }>>(`${this.baseUrl}/logout`, {}).pipe(
      tap(() => {
        this.userSignal.set(null);
        void this.router.navigate(['/login']);
      }),
    );
  }

  clearSession(): void {
    this.userSignal.set(null);
  }

  updateProfile(payload: UpdateProfilePayload): Observable<ApiSuccess<User>> {
    return this.http.patch<ApiSuccess<User>>(`${this.baseUrl}/profile`, payload).pipe(
      tap((res) => {
        this.userSignal.set(res.data);
      }),
    );
  }

  changePassword(payload: ChangePasswordPayload): Observable<ApiSuccess<{ updated: boolean }>> {
    return this.http.patch<ApiSuccess<{ updated: boolean }>>(`${this.baseUrl}/password`, payload);
  }

  getStats(): Observable<ApiSuccess<UserStats>> {
    return this.http.get<ApiSuccess<UserStats>>(`${this.baseUrl}/stats`);
  }
}
