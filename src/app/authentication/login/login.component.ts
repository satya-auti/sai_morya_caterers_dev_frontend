import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { NotificationToastService } from '../../core/services/notification-toast.service';

@Component({
  selector: 'smc-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center p-3" style="background: linear-gradient(135deg, #4e1219 0%, #6d1d26 55%, #b24b1d 100%);">
      <div class="smc-card p-4 p-md-5 w-100 shadow-lg" style="max-width: 450px; border-top: 5px solid var(--smc-accent);">
        <div class="text-center mb-4">
          <div
            class="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold mb-2"
            style="width: 56px; height: 56px; background: var(--smc-primary); color: var(--smc-accent); font-family: 'Playfair Display', serif; font-size: 22px;">
            SM
          </div>
          <h1 class="smc-brand-heading h2 mb-1">Sai Morya Caterers</h1>
          <p class="text-muted small mb-0">Authentic Catering Management System</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="w-100 mb-2">
            <mat-label>Email or Mobile Number</mat-label>
            <input matInput formControlName="identifier" autocomplete="username" />
            @if (form.controls.identifier.touched && form.controls.identifier.invalid) {
              <mat-error>Email or mobile number is required.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-100 mb-2">
            <mat-label>Password</mat-label>
            <input matInput [type]="hidePassword() ? 'password' : 'text'" formControlName="password" autocomplete="current-password" />
            <button mat-icon-button matSuffix type="button" (click)="hidePassword.set(!hidePassword())">
              <mat-icon>{{ hidePassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <mat-error>Password is required.</mat-error>
            }
          </mat-form-field>

          <div class="d-flex justify-content-end mb-3">
            <a routerLink="/auth/forgot-password" class="small text-decoration-none fw-medium" style="color: var(--smc-primary);">
              Forgot Password?
            </a>
          </div>

          <button mat-flat-button class="w-100 py-2 smc-btn-primary" type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="text-center mt-4 pt-3 border-top">
          <span class="text-muted small">New customer?</span>
          <a routerLink="/auth/register" class="ms-1 small fw-semibold text-decoration-none" style="color: var(--smc-secondary);">
            Create Customer Account
          </a>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(NotificationToastService);
  private readonly router = inject(Router);

  readonly hidePassword = signal(true);
  readonly submitting = signal(false);

  readonly form = this.fb.nonNullable.group({
    identifier: ['', Validators.required],
    password: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Welcome to Sai Morya Caterers!');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error(err?.error?.message ?? 'Login failed. Please check your credentials.');
      }
    });
  }
}
