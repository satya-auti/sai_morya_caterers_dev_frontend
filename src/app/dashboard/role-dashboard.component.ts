import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'smc-role-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="smc-card p-4 mb-4">
      <h2 class="smc-brand-heading h3 mb-1">Welcome, {{ authService.currentUser()?.fullName }}</h2>
      <p class="text-muted mb-0">
        Role: <span class="badge" style="background: var(--smc-secondary);">{{ authService.primaryRole() }}</span>
      </p>
    </div>

    <div class="row g-3">
      <div class="col-md-4">
        <div class="smc-card p-4 h-100">
          <h3 class="h6 text-muted">Account Status</h3>
          <p class="fs-5 fw-semibold mb-0 text-success">Active & Verified</p>
        </div>
      </div>
      <div class="col-md-4">
        <div class="smc-card p-4 h-100">
          <h3 class="h6 text-muted">Primary Contact</h3>
          <p class="fs-5 fw-semibold mb-0">{{ authService.currentUser()?.primaryMobile }}</p>
        </div>
      </div>
      <div class="col-md-4">
        <div class="smc-card p-4 h-100">
          <h3 class="h6 text-muted">Registered Email</h3>
          <p class="fs-6 fw-semibold mb-0">{{ authService.currentUser()?.email }}</p>
        </div>
      </div>
    </div>
  `
})
export class RoleDashboardComponent {
  readonly authService = inject(AuthService);
}
