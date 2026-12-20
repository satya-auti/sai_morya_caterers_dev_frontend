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
  selector: 'smc-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="min-vh-100 py-4 px-3" style="background: var(--smc-bg);">
      <div class="smc-card p-4 p-md-5 mx-auto" style="max-width: 820px;">
        <div class="text-center mb-4">
          <h1 class="smc-brand-heading h2 mb-1">Customer Registration</h1>
          <p class="text-muted mb-0">Register with Sai Morya Caterers to submit inquiries and track orders</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="row g-3">
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>First Name</mat-label>
                <input matInput formControlName="firstName" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Last Name</mat-label>
                <input matInput formControlName="lastName" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Email Address</mat-label>
                <input matInput type="email" formControlName="email" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Primary Mobile (10 digits)</mat-label>
                <input matInput formControlName="primaryMobile" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Alternate Mobile (Optional)</mat-label>
                <input matInput formControlName="alternateMobile" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>WhatsApp Number (Optional)</mat-label>
                <input matInput formControlName="whatsAppNumber" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Address Line 1</mat-label>
                <input matInput formControlName="addressLine1" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Address Line 2 (Optional)</mat-label>
                <input matInput formControlName="addressLine2" />
              </mat-form-field>
            </div>
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Village / City</mat-label>
                <input matInput formControlName="villageOrCity" />
              </mat-form-field>
            </div>
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Taluka</mat-label>
                <input matInput formControlName="taluka" />
              </mat-form-field>
            </div>
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>District</mat-label>
                <input matInput formControlName="district" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>State</mat-label>
                <input matInput formControlName="state" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>PIN Code (6 digits)</mat-label>
                <input matInput formControlName="pinCode" />
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Password</mat-label>
                <input matInput type="password" formControlName="password" />
                <mat-hint>Min 8 chars, upper, lower, digit & special char</mat-hint>
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Confirm Password</mat-label>
                <input matInput type="password" formControlName="confirmPassword" />
              </mat-form-field>
            </div>
          </div>

          <div class="d-flex justify-content-between align-items-center mt-4">
            <a routerLink="/auth/login" class="text-decoration-none" style="color: var(--smc-primary);">
              Already registered? Sign In
            </a>
            <button mat-flat-button class="smc-btn-primary px-4 py-2" type="submit" [disabled]="submitting()">
              {{ submitting() ? 'Registering...' : 'Register' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(NotificationToastService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);

  readonly form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    primaryMobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    alternateMobile: [''],
    whatsAppNumber: [''],
    addressLine1: ['', Validators.required],
    addressLine2: [''],
    villageOrCity: ['', Validators.required],
    taluka: ['', Validators.required],
    district: ['', Validators.required],
    state: ['Maharashtra', Validators.required],
    pinCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.authService.registerCustomer(this.form.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Registration successful!');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.submitting.set(false);
        const msg = err?.error?.errors?.[0] ?? err?.error?.message ?? 'Registration failed.';
        this.toast.error(msg);
      }
    });
  }
}
