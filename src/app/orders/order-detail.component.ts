import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../core/services/auth.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import { OperationsService } from '../core/services/operations.service';
import {
  ORDER_STATUS_LABELS,
  OrderDetailDto,
  PAYMENT_STATUS_LABELS,
  QuotationOrderService
} from '../core/services/quotation-order.service';
import { MEAL_TYPE_LABELS } from '../core/models/catering.models';

@Component({
  selector: 'smc-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, MatButtonModule, MatFormFieldModule, MatSelectModule, MatInputModule],
  template: `
    @if (order(); as o) {
      <div class="smc-card p-4 mb-4">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
          <div>
            <h2 class="smc-brand-heading h4 mb-1">{{ o.functionName }}</h2>
            <span class="text-muted small">{{ o.orderNumber }} • {{ o.functionTypeName }}</span>
          </div>
          <div class="d-flex gap-2 flex-wrap">
            @if (isStaff) {
              <a mat-flat-button class="smc-btn-secondary" [routerLink]="['/kirana', o.id]">Kirana List</a>
              <a mat-stroked-button color="primary" [routerLink]="['/expenses', o.id]">Expenses & Profit</a>
            }
            <button mat-stroked-button color="primary" (click)="downloadPdf()">Download PDF</button>
            <a mat-stroked-button color="accent" [href]="whatsAppUrl()" target="_blank" rel="noopener">Share on WhatsApp</a>
          </div>
        </div>

        <div class="d-flex gap-2 mb-3">
          <span class="badge bg-primary fs-6">{{ orderStatusLabels[o.orderStatus] }}</span>
          <span class="badge bg-secondary fs-6">Payment: {{ paymentStatusLabels[o.paymentStatus] }}</span>
        </div>

        <div class="row g-3 mb-4">
          <div class="col-md-4">
            <strong>Customer:</strong> {{ o.customerName }} ({{ o.customerCode }})<br />
            <small class="text-muted">{{ o.customerMobile }}</small>
          </div>
          <div class="col-md-4">
            <strong>Dates:</strong> {{ o.functionStartDate }} to {{ o.functionEndDate }}<br />
            <strong>Total Amount:</strong> ₹{{ o.totalAmount | number: '1.2-2' }}
          </div>
          <div class="col-md-4">
            <strong>Venue:</strong> {{ o.venueName }}<br />
            <small class="text-muted">{{ o.venueAddress }}, {{ o.villageOrCity }}</small>
          </div>
        </div>

        <h3 class="h6 fw-semibold mb-2">Meal Schedules</h3>
        @for (meal of o.mealSchedules; track meal.id) {
          <div class="border rounded p-3 mb-2 bg-light">
            <strong>{{ meal.mealDate }} — {{ mealTypeLabels[meal.mealType] }}</strong> ({{ meal.expectedGuests }} guests)
            @if (meal.menuPackageName) {
              <div class="small">Package: {{ meal.menuPackageName }}</div>
            }
          </div>
        }

        @if (isStaff) {
          <div class="border-top pt-3 mt-4">
            <h3 class="h6 fw-semibold mb-2">Update Order Status</h3>
            <div class="row g-2 align-items-end">
              <div class="col-md-4">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>New Status</mat-label>
                  <mat-select [(ngModel)]="selectedStatus">
                    @for (entry of statusEntries; track entry[0]) {
                      <mat-option [value]="+entry[0]">{{ entry[1] }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>
              <div class="col-md-6">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Remarks / Cancellation Reason</mat-label>
                  <input matInput [(ngModel)]="statusRemarks" />
                </mat-form-field>
              </div>
              <div class="col-md-2">
                <button mat-flat-button class="smc-btn-primary w-100" (click)="updateStatus()">Update</button>
              </div>
            </div>
          </div>
        }

        @if (!isStaff && o.orderStatus === 10) {
          <div class="border-top pt-3 mt-4">
            <h3 class="h6 fw-semibold mb-2">Submit Order Feedback</h3>
            <div class="row g-2 align-items-end">
              <div class="col-md-2">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Overall (1-5)</mat-label>
                  <input matInput type="number" min="1" max="5" [(ngModel)]="feedbackRating" />
                </mat-form-field>
              </div>
              <div class="col-md-8">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Your Comments</mat-label>
                  <input matInput [(ngModel)]="feedbackComments" />
                </mat-form-field>
              </div>
              <div class="col-md-2">
                <button mat-flat-button class="smc-btn-primary w-100" (click)="submitFeedback()">Submit</button>
              </div>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class OrderDetailComponent implements OnInit {
  readonly id = input.required<string>();
  private readonly service = inject(QuotationOrderService);
  private readonly ops = inject(OperationsService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(NotificationToastService);

  readonly isStaff = this.authService.hasRole(['Admin', 'Manager']);
  readonly orderStatusLabels = ORDER_STATUS_LABELS;
  readonly paymentStatusLabels = PAYMENT_STATUS_LABELS;
  readonly mealTypeLabels = MEAL_TYPE_LABELS;
  readonly statusEntries = Object.entries(ORDER_STATUS_LABELS);

  readonly order = signal<OrderDetailDto | null>(null);
  selectedStatus = 6;
  statusRemarks = '';
  feedbackRating = 5;
  feedbackComments = '';

  ngOnInit(): void {
    this.service.getOrderById(this.id()).subscribe((res) => {
      if (res.data) {
        this.order.set(res.data);
        this.selectedStatus = res.data.orderStatus;
      }
    });
  }

  whatsAppUrl(): string {
    const o = this.order();
    if (!o) return '';
    return this.service.buildWhatsAppShareUrl(
      o.customerMobile,
      `Namaskar ${o.customerName}, your order ${o.orderNumber} (${o.functionName}) on ${o.functionStartDate} is ${ORDER_STATUS_LABELS[o.orderStatus]}. Total: ₹${o.totalAmount}. - Sai Morya Caterers`
    );
  }

  downloadPdf(): void {
    this.service.downloadOrderPdf(this.id()).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.order()?.orderNumber ?? 'order'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  updateStatus(): void {
    const cancelReason = this.selectedStatus === 11 ? this.statusRemarks : undefined;
    this.service.updateOrderStatus(this.id(), this.selectedStatus, this.statusRemarks, cancelReason).subscribe({
      next: (res) => {
        this.order.set(res.data);
        this.toast.success('Order status updated.');
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Update failed.')
    });
  }

  submitFeedback(): void {
    this.ops
      .submitFeedback({
        orderId: this.id(),
        rating: this.feedbackRating,
        foodQualityRating: this.feedbackRating,
        serviceRating: this.feedbackRating,
        comments: this.feedbackComments
      })
      .subscribe({
        next: (res) => this.toast.success(res.message),
        error: (err) => this.toast.error(err?.error?.message ?? 'Failed to submit feedback.')
      });
  }
}
