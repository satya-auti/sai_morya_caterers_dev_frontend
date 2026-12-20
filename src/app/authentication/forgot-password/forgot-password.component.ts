import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/services/auth.service';
import { NotificationToastService } from '../../core/services/notification-toast.service';

@Component({
  selector: 'smc-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center p-3" style="background: var(--smc-bg);">
      <div class="smc-card p-4 p-md-5 w-100" style="max-width: 460px;">
        <h1 class="smc-brand-heading h3 mb-2">Forgot Password</h1>
        <p class="text-muted small mb-4">Enter your registered email address to receive a password reset token.</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="w-100 mb-3">
            <mat-label>Email Address</mat-label>
            <input matInput type="email" formControlName="email" />
          </mat-form-field>

          <button mat-flat-button class="w-100 smc-btn-primary py-2" type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Sending...' : 'Request Reset Token' }}
          </button>
        </form>

        @if (devToken()) {
          <div class="alert alert-info mt-3 small">
            <strong>Dev Reset Token:</strong> <code>{{ devToken() }}</code>
            <div class="mt-2">
              <a routerLink="/auth/reset-password" class="fw-semibold">Proceed to Reset Password</a>
            </div>
          </div>
        }

        <div class="text-center mt-3">
          <a routerLink="/auth/login" class="small text-decoration-none">Back to Login</a>
        </div>
      </div>
    </div>
  `
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(NotificationToastService);

  readonly submitting = signal(false);
  readonly devToken = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.submitting.set(true);
    this.authService.forgotPassword(this.form.controls.email.value).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.devToken.set(res.data?.resetToken ?? null);
        this.toast.success(res.message);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error(err?.error?.message ?? 'Unable to process request.');
      }
    });
  }
}
