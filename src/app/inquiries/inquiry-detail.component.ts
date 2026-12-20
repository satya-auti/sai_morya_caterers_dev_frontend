import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { InquiryService } from '../core/services/inquiry.service';
import { AuthService } from '../core/services/auth.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import {
  FOOD_TYPE_LABELS,
  INQUIRY_STATUS_LABELS,
  InquiryDetailDto,
  MEAL_TYPE_LABELS
} from '../core/models/catering.models';

@Component({
  selector: 'smc-inquiry-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, MatFormFieldModule, MatSelectModule, MatInputModule, MatButtonModule],
  template: `
    @if (inquiry(); as inq) {
      <div class="smc-card p-4 mb-4">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
          <div>
            <h2 class="smc-brand-heading h4 mb-1">{{ inq.functionName }}</h2>
            <span class="text-muted small">{{ inq.inquiryNumber }} • {{ inq.functionTypeName }}</span>
          </div>
          <div class="d-flex gap-2 align-items-center">
            @if (isStaff) {
              <a mat-flat-button class="smc-btn-secondary" [routerLink]="['/quotations/new']" [queryParams]="{ inquiryId: inq.id }">
                Prepare Quotation
              </a>
            }
            <span class="badge fs-6 bg-info text-dark">{{ statusLabels[inq.status] }}</span>
          </div>
        </div>

        <div class="row g-3 mb-4">
          <div class="col-md-4">
            <strong>Customer:</strong> {{ inq.customerName }} ({{ inq.customerCode }})<br />
            <small class="text-muted">{{ inq.customerMobile }} • {{ inq.customerEmail }}</small>
          </div>
          <div class="col-md-4">
            <strong>Dates:</strong> {{ inq.functionStartDate }} to {{ inq.functionEndDate }}<br />
            <strong>Expected Guests:</strong> {{ inq.expectedTotalGuests }}
          </div>
          <div class="col-md-4">
            <strong>Venue:</strong> {{ inq.venueName }}<br />
            <small class="text-muted">{{ inq.venueAddress }}, {{ inq.villageOrCity }}, {{ inq.district }} - {{ inq.pinCode }}</small>
          </div>
        </div>

        <h3 class="h6 fw-semibold mb-2">Meal Schedules</h3>
        @for (meal of inq.mealSchedules; track meal.id) {
          <div class="border rounded p-3 mb-2 bg-light">
            <div class="d-flex justify-content-between">
              <strong>{{ meal.mealDate }} — {{ mealTypeLabels[meal.mealType] }}</strong>
              <span>{{ meal.expectedGuests }} guests • {{ foodTypeLabels[meal.foodTypePreference] }}</span>
            </div>
            @if (meal.menuPackageName) {
              <div class="small mt-1"><strong>Package:</strong> {{ meal.menuPackageName }}</div>
            }
            @if (meal.selectedFoodItems.length > 0) {
              <div class="d-flex flex-wrap gap-1 mt-2">
                @for (item of meal.selectedFoodItems; track item.foodItemId) {
                  <span class="badge bg-white text-dark border">{{ item.name }}</span>
                }
              </div>
            }
          </div>
        }

        @if (inq.additionalServices.length > 0) {
          <h3 class="h6 fw-semibold mt-4 mb-2">Additional Services</h3>
          <div class="d-flex flex-wrap gap-2">
            @for (svc of inq.additionalServices; track svc.serviceName) {
              <span class="badge bg-secondary">{{ svc.serviceName }}</span>
            }
          </div>
        }
      </div>

      @if (isStaff) {
        <div class="smc-card p-4">
          <h3 class="h6 fw-semibold mb-3">Manager / Admin Review</h3>
          <form [formGroup]="reviewForm" (ngSubmit)="updateStatus()" class="row g-3 align-items-end">
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Inquiry Status</mat-label>
                <mat-select formControlName="status">
                  @for (entry of statusEntries; track entry[0]) {
                    <mat-option [value]="+entry[0]">{{ entry[1] }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Internal Notes (Staff Only)</mat-label>
                <input matInput formControlName="internalNotes" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <button mat-flat-button class="smc-btn-primary w-100" type="submit">Update</button>
            </div>
          </form>
        </div>
      }
    }
  `
})
export class InquiryDetailComponent implements OnInit {
  readonly id = input.required<string>();
  private readonly inquiryService = inject(InquiryService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);

  readonly isStaff = this.authService.hasRole(['Admin', 'Manager']);
  readonly statusLabels = INQUIRY_STATUS_LABELS;
  readonly mealTypeLabels = MEAL_TYPE_LABELS;
  readonly foodTypeLabels = FOOD_TYPE_LABELS;
  readonly statusEntries = Object.entries(INQUIRY_STATUS_LABELS);

  readonly inquiry = signal<InquiryDetailDto | null>(null);
  readonly reviewForm = this.fb.nonNullable.group({
    status: [1],
    internalNotes: ['']
  });

  ngOnInit(): void {
    this.inquiryService.getById(this.id()).subscribe((res) => {
      if (res.data) {
        this.inquiry.set(res.data);
        this.reviewForm.patchValue({
          status: res.data.status,
          internalNotes: res.data.internalNotes ?? ''
        });
      }
    });
  }

  updateStatus(): void {
    const { status, internalNotes } = this.reviewForm.getRawValue();
    this.inquiryService.updateStatus(this.id(), status, internalNotes).subscribe({
      next: (res) => {
        this.inquiry.set(res.data);
        this.toast.success('Inquiry updated.');
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Update failed.')
    });
  }
}
