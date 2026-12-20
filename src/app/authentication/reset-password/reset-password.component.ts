import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/services/auth.service';
import { NotificationToastService } from '../../core/services/notification-toast.service';

@Component({
  selector: 'smc-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center p-3" style="background: var(--smc-bg);">
      <div class="smc-card p-4 p-md-5 w-100" style="max-width: 460px;">
        <h1 class="smc-brand-heading h3 mb-2">Reset Password</h1>
        <p class="text-muted small mb-4">Enter your email, reset token, and new password.</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="w-100 mb-2">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="w-100 mb-2">
            <mat-label>Reset Token</mat-label>
            <input matInput formControlName="token" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="w-100 mb-2">
            <mat-label>New Password</mat-label>
            <input matInput type="password" formControlName="newPassword" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="w-100 mb-3">
            <mat-label>Confirm New Password</mat-label>
            <input matInput type="password" formControlName="confirmNewPassword" />
          </mat-form-field>

          <button mat-flat-button class="w-100 smc-btn-primary py-2" type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Resetting...' : 'Reset Password' }}
          </button>
        </form>

        <div class="text-center mt-3">
          <a routerLink="/auth/login" class="small text-decoration-none">Back to Login</a>
        </div>
      </div>
    </div>
  `
})
export class ResetPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(NotificationToastService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    token: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmNewPassword: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.submitting.set(true);
    this.authService.resetPassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Password reset successfully. Please sign in.');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error(err?.error?.message ?? 'Reset failed.');
      }
    });
  }
}
