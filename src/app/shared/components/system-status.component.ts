import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/models/api-response.model';

interface HealthPayload {
  service: string;
  status: string;
  utcNow: string;
  istNow: string;
}

@Component({
  selector: 'smc-system-status',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container py-5">
      <div class="smc-card p-4 p-md-5 mx-auto" style="max-width: 720px;">
        <h1 class="smc-brand-heading mb-2">Sai Morya Caterers</h1>
        <p class="text-muted mb-4">Catering Management System — Phase 1 Environment Check</p>

        @if (loading()) {
          <div class="alert alert-info mb-0">Checking backend API connectivity...</div>
        } @else if (error()) {
          <div class="alert alert-warning mb-0">
            <strong>API Unreachable:</strong> {{ error() }}
          </div>
        } @else if (health()) {
          <div class="alert alert-success mb-0">
            <div><strong>Service:</strong> {{ health()!.service }}</div>
            <div><strong>Status:</strong> {{ health()!.status }}</div>
            <div><strong>IST Time:</strong> {{ health()!.istNow }}</div>
            <div><strong>UTC Time:</strong> {{ health()!.utcNow }}</div>
          </div>
        }
      </div>
    </div>
  `
})
export class SystemStatusComponent implements OnInit {
  private readonly http = inject(HttpClient);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly health = signal<HealthPayload | null>(null);

  ngOnInit(): void {
    this.http.get<ApiResponse<HealthPayload>>(`${environment.apiUrl}/health`).subscribe({
      next: (res) => {
        this.health.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.message ?? 'Unable to reach API.');
        this.loading.set(false);
      }
    });
  }
}
