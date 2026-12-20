import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService } from '../../core/services/auth.service';
import { NotificationToastService } from '../../core/services/notification-toast.service';
import { ProfileDto } from '../../core/models/auth.models';

@Component({
  selector: 'smc-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatTabsModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">My Profile</h2>

      <mat-tab-group>
        <mat-tab label="Profile Details">
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="pt-3">
            @if (profile()?.customerAddress) {
              <div class="alert alert-light border mb-3">
                <strong>Customer ID:</strong> {{ profile()!.customerAddress!.customerCode }}
              </div>
            }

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
                  <mat-label>Alternate Mobile</mat-label>
                  <input matInput formControlName="alternateMobile" />
                </mat-form-field>
              </div>
              <div class="col-md-6">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>WhatsApp Number</mat-label>
                  <input matInput formControlName="whatsAppNumber" />
                </mat-form-field>
              </div>
            </div>

            <button mat-flat-button class="smc-btn-primary mt-2" type="submit">Save Profile</button>
          </form>
        </mat-tab>

        <mat-tab label="Change Password">
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="pt-3" style="max-width: 440px;">
            <mat-form-field appearance="outline" class="w-100 mb-2">
              <mat-label>Current Password</mat-label>
              <input matInput type="password" formControlName="currentPassword" />
            </mat-form-field>
            <mat-form-field appearance="outline" class="w-100 mb-2">
              <mat-label>New Password</mat-label>
              <input matInput type="password" formControlName="newPassword" />
            </mat-form-field>
            <mat-form-field appearance="outline" class="w-100 mb-3">
              <mat-label>Confirm New Password</mat-label>
              <input matInput type="password" formControlName="confirmNewPassword" />
            </mat-form-field>

            <button mat-flat-button class="smc-btn-primary" type="submit">Update Password</button>
          </form>
        </mat-tab>
      </mat-tab-group>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(NotificationToastService);

  readonly profile = signal<ProfileDto | null>(null);

  readonly profileForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    alternateMobile: [''],
    whatsAppNumber: ['']
  });

  readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmNewPassword: ['', Validators.required]
  });

  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (res) => {
        if (res.data) {
          this.profile.set(res.data);
          this.profileForm.patchValue({
            firstName: res.data.firstName,
            lastName: res.data.lastName,
            alternateMobile: res.data.alternateMobile ?? '',
            whatsAppNumber: res.data.whatsAppNumber ?? ''
          });
        }
      }
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.authService.updateProfile(this.profileForm.getRawValue()).subscribe({
      next: (res) => {
        this.profile.set(res.data);
        this.toast.success('Profile updated.');
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Update failed.')
    });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) return;
    this.authService.changePassword(this.passwordForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Password changed successfully.');
        this.passwordForm.reset();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Password change failed.')
    });
  }
}
