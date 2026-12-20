import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  AuthResponse,
  LoginRequest,
  ProfileDto,
  RegisterCustomerRequest,
  UserRole,
  UserSummary
} from '../models/auth.models';

const ACCESS_TOKEN_KEY = 'smc_access_token';
const REFRESH_TOKEN_KEY = 'smc_refresh_token';
const USER_KEY = 'smc_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  readonly currentUser = signal<UserSummary | null>(this.loadStoredUser());
  readonly isAuthenticated = computed(() => !!this.currentUser() && !!this.getAccessToken());
  readonly primaryRole = computed<UserRole | null>(() => this.currentUser()?.roles[0] ?? null);

  registerCustomer(payload: RegisterCustomerRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/register`, payload).pipe(
      tap((res) => {
        if (res.success && res.data) {
          this.persistSession(res.data);
        }
      })
    );
  }

  login(payload: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/login`, payload).pipe(
      tap((res) => {
        if (res.success && res.data) {
          this.persistSession(res.data);
        }
      })
    );
  }

  refreshToken(): Observable<ApiResponse<AuthResponse>> {
    const refreshToken = this.getRefreshToken() ?? '';
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/refresh-token`, { refreshToken }).pipe(
      tap((res) => {
        if (res.success && res.data) {
          this.persistSession(res.data);
        }
      })
    );
  }

  logout(): void {
    const refreshToken = this.getRefreshToken();
    if (refreshToken) {
      this.http.post(`${this.baseUrl}/logout`, { refreshToken }).subscribe({
        error: () => {
          // Clear local session regardless of network failure
        }
      });
    }
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  forgotPassword(email: string): Observable<ApiResponse<{ resetToken?: string }>> {
    return this.http.post<ApiResponse<{ resetToken?: string }>>(`${this.baseUrl}/forgot-password`, { email });
  }

  resetPassword(payload: {
    email: string;
    token: string;
    newPassword: string;
    confirmNewPassword: string;
  }): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.baseUrl}/reset-password`, payload);
  }

  changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.baseUrl}/change-password`, payload);
  }

  getProfile(): Observable<ApiResponse<ProfileDto>> {
    return this.http.get<ApiResponse<ProfileDto>>(`${this.baseUrl}/me`);
  }

  updateProfile(payload: Record<string, string | undefined>): Observable<ApiResponse<ProfileDto>> {
    return this.http.put<ApiResponse<ProfileDto>>(`${this.baseUrl}/me`, payload);
  }

  hasRole(allowedRoles: UserRole[]): boolean {
    const roles = this.currentUser()?.roles ?? [];
    return allowedRoles.some((r) => roles.includes(r));
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  clearSession(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  private persistSession(auth: AuthResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, auth.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, auth.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
    this.currentUser.set(auth.user);
  }

  private loadStoredUser(): UserSummary | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserSummary;
    } catch {
      return null;
    }
  }
}
