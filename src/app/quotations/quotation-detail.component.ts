import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../core/services/auth.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import {
  QUOTATION_STATUS_LABELS,
  QuotationDetailDto,
  QuotationOrderService
} from '../core/services/quotation-order.service';

@Component({
  selector: 'smc-quotation-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    @if (quotation(); as q) {
      <div class="smc-card p-4">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
          <div>
            <h2 class="smc-brand-heading h4 mb-1">{{ q.quotationNumber }} (v{{ q.version }})</h2>
            <small class="text-muted">Customer: {{ q.customerName }} ({{ q.customerCode }}) • Valid until {{ q.validUntilDate }}</small>
          </div>
          <div class="d-flex gap-2 flex-wrap">
            <button mat-stroked-button color="primary" (click)="downloadPdf()">Download PDF</button>
            <a mat-stroked-button color="accent" [href]="whatsAppUrl()" target="_blank" rel="noopener">Share on WhatsApp</a>
            @if (isStaff && q.status === 1) {
              <button mat-flat-button class="smc-btn-secondary" (click)="send()">Send to Customer</button>
            }
            @if (isStaff && (q.status === 2 || q.status === 4)) {
              <button mat-flat-button class="smc-btn-primary" (click)="convertToOrder()">Convert to Order</button>
            }
          </div>
        </div>

        <div class="mb-3">
          <span class="badge bg-warning text-dark fs-6">{{ statusLabels[q.status] }}</span>
        </div>

        <table class="table table-bordered">
          <thead class="table-light">
            <tr>
              <th>Description</th>
              <th class="text-end">Guests</th>
              <th class="text-end">Rate (₹)</th>
              <th class="text-end">Line Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            @for (item of q.items; track item.id) {
              <tr>
                <td>{{ item.description }}</td>
                <td class="text-end">{{ item.guestCount }}</td>
                <td class="text-end">{{ item.ratePerPerson | number: '1.2-2' }}</td>
                <td class="text-end">{{ item.lineTotal | number: '1.2-2' }}</td>
              </tr>
            }
          </tbody>
        </table>

        <div class="row justify-content-end">
          <div class="col-md-5">
            <ul class="list-group">
              <li class="list-group-item d-flex justify-content-between"><span>Subtotal</span><strong>₹{{ q.subtotal | number: '1.2-2' }}</strong></li>
              <li class="list-group-item d-flex justify-content-between"><span>Staff / Transport / Equipment</span><strong>₹{{ (q.staffCharges + q.transportationCharges + q.equipmentCharges + q.additionalFoodCharges + q.otherCharges) | number: '1.2-2' }}</strong></li>
              <li class="list-group-item d-flex justify-content-between"><span>Discount</span><strong>-₹{{ q.discountAmount | number: '1.2-2' }}</strong></li>
              <li class="list-group-item d-flex justify-content-between"><span>Tax</span><strong>₹{{ q.taxAmount | number: '1.2-2' }}</strong></li>
              <li class="list-group-item d-flex justify-content-between bg-light"><strong class="fs-5">Final Amount</strong><strong class="fs-5 text-danger">₹{{ q.finalAmount | number: '1.2-2' }}</strong></li>
              <li class="list-group-item d-flex justify-content-between"><span>Required Advance</span><strong>₹{{ q.requiredAdvanceAmount | number: '1.2-2' }}</strong></li>
            </ul>
          </div>
        </div>

        @if (isCustomer && (q.status === 2 || q.status === 3)) {
          <div class="border-top pt-3 mt-4">
            <h3 class="h6 fw-semibold">Respond to Quotation</h3>
            <mat-form-field appearance="outline" class="w-100 mb-2">
              <mat-label>Comments / Requested Changes (Optional)</mat-label>
              <input matInput [(ngModel)]="feedbackNotes" />
            </mat-form-field>
            <div class="d-flex gap-2 flex-wrap">
              <button mat-flat-button class="smc-btn-primary" (click)="respond(true, false)">Accept Quotation</button>
              <button mat-stroked-button color="primary" (click)="respond(false, true)">Request Changes</button>
              <button mat-stroked-button color="warn" (click)="respond(false, false)">Reject</button>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class QuotationDetailComponent implements OnInit {
  readonly id = input.required<string>();
  private readonly service = inject(QuotationOrderService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(NotificationToastService);
  private readonly router = inject(Router);

  readonly isStaff = this.authService.hasRole(['Admin', 'Manager']);
  readonly isCustomer = this.authService.primaryRole() === 'Customer';
  readonly statusLabels = QUOTATION_STATUS_LABELS;
  readonly quotation = signal<QuotationDetailDto | null>(null);
  feedbackNotes = '';

  ngOnInit(): void {
    this.service.getQuotationById(this.id()).subscribe((res) => res.data && this.quotation.set(res.data));
  }

  whatsAppUrl(): string {
    const q = this.quotation();
    if (!q) return '';
    return this.service.buildWhatsAppShareUrl(
      q.customerMobile,
      `Namaskar ${q.customerName}, your quotation ${q.quotationNumber} from Sai Morya Caterers for ₹${q.finalAmount} is ready. Valid until ${q.validUntilDate}.`
    );
  }

  downloadPdf(): void {
    this.service.downloadQuotationPdf(this.id()).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.quotation()?.quotationNumber ?? 'quotation'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  send(): void {
    this.service.sendQuotation(this.id()).subscribe({
      next: (res) => {
        this.quotation.set(res.data);
        this.toast.success('Quotation sent to customer.');
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed to send.')
    });
  }

  respond(accept: boolean, requestChanges: boolean): void {
    this.service.respondToQuotation(this.id(), accept, requestChanges, this.feedbackNotes).subscribe({
      next: (res) => {
        this.quotation.set(res.data);
        this.toast.success('Your response has been recorded.');
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  convertToOrder(): void {
    this.service.convertToOrder(this.id()).subscribe({
      next: (res) => {
        this.toast.success(res.message);
        if (res.data) {
          this.router.navigate(['/orders', res.data.id]);
        }
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Conversion failed.')
    });
  }
}
