import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/services/auth.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import { EmployeePaymentDto, OperationsService, OrderPaymentSummaryDto } from '../core/services/operations.service';
import { OrderListItemDto, QuotationOrderService } from '../core/services/quotation-order.service';

@Component({
  selector: 'smc-payments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTabsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">Payments Management</h2>

      <mat-tab-group>
        @if (canViewCustomerPayments) {
          <mat-tab label="Customer Order Payments">
            <div class="pt-3">
              <mat-form-field appearance="outline" class="w-100 mb-3" style="max-width: 420px;">
                <mat-label>Select Order</mat-label>
                <mat-select (selectionChange)="loadOrderPayments($event.value)">
                  @for (o of orders(); track o.id) {
                    <mat-option [value]="o.id">{{ o.orderNumber }} — {{ o.functionName }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              @if (orderSummary(); as s) {
                <div class="row g-2 mb-3">
                  <div class="col-md-3"><div class="border rounded p-2">Total: <strong>₹{{ s.totalAmount | number: '1.2-2' }}</strong></div></div>
                  <div class="col-md-3"><div class="border rounded p-2 text-success">Paid: <strong>₹{{ s.totalConfirmedPaid | number: '1.2-2' }}</strong></div></div>
                  <div class="col-md-3"><div class="border rounded p-2 text-danger">Balance: <strong>₹{{ s.remainingBalance | number: '1.2-2' }}</strong></div></div>
                  <div class="col-md-3"><div class="border rounded p-2">Completion: <strong>{{ s.completionPercentage }}%</strong></div></div>
                </div>

                @if (isStaff) {
                  <form [formGroup]="custPayForm" (ngSubmit)="recordCustomerPayment(s.orderId)" class="border rounded p-3 mb-3 bg-light">
                    <div class="row g-2">
                      <div class="col-md-3">
                        <mat-form-field appearance="outline" class="w-100">
                          <mat-label>Amount (₹)</mat-label>
                          <input matInput type="number" formControlName="amount" />
                        </mat-form-field>
                      </div>
                      <div class="col-md-3">
                        <mat-form-field appearance="outline" class="w-100">
                          <mat-label>Type</mat-label>
                          <mat-select formControlName="paymentType">
                            <mat-option [value]="1">Booking Advance</mat-option>
                            <mat-option [value]="2">Partial Payment</mat-option>
                            <mat-option [value]="3">Final Payment</mat-option>
                            <mat-option [value]="4">Full Payment</mat-option>
                            <mat-option [value]="5">Refund</mat-option>
                          </mat-select>
                        </mat-form-field>
                      </div>
                      <div class="col-md-3">
                        <mat-form-field appearance="outline" class="w-100">
                          <mat-label>Method</mat-label>
                          <mat-select formControlName="paymentMethod">
                            <mat-option [value]="1">Cash</mat-option>
                            <mat-option [value]="2">UPI</mat-option>
                            <mat-option [value]="3">Cheque</mat-option>
                            <mat-option [value]="4">Bank Transfer</mat-option>
                          </mat-select>
                        </mat-form-field>
                      </div>
                      <div class="col-md-3">
                        <mat-form-field appearance="outline" class="w-100">
                          <mat-label>Reference #</mat-label>
                          <input matInput formControlName="transactionReference" />
                        </mat-form-field>
                      </div>
                    </div>
                    <button mat-flat-button class="smc-btn-primary" type="submit">Record Payment</button>
                  </form>
                }

                <table class="table table-bordered table-sm">
                  <thead class="table-light">
                    <tr>
                      <th>Ref #</th>
                      <th>Date</th>
                      <th class="text-end">Amount (₹)</th>
                      <th>Status</th>
                      <th>Receipt</th>
                      @if (isAdmin) { <th>Action</th> }
                    </tr>
                  </thead>
                  <tbody>
                    @for (p of s.payments; track p.id) {
                      <tr>
                        <td>{{ p.paymentReferenceNumber }}</td>
                        <td>{{ p.paymentDateUtc | date: 'mediumDate' }}</td>
                        <td class="text-end">₹{{ p.amount | number: '1.2-2' }}</td>
                        <td>{{ p.transactionStatus === 2 ? 'Confirmed' : p.transactionStatus === 4 ? 'Reversed' : 'Pending' }}</td>
                        <td>
                          <button mat-stroked-button color="primary" (click)="downloadCustomerReceipt(p.id, p.paymentReferenceNumber)">PDF</button>
                        </td>
                        @if (isAdmin) {
                          <td>
                            @if (p.transactionStatus === 2) {
                              <button mat-stroked-button color="warn" (click)="reverse(p.id, s.orderId)">Reverse</button>
                            }
                          </td>
                        }
                      </tr>
                    }
                  </tbody>
                </table>
              }
            </div>
          </mat-tab>
        }

        @if (canViewEmployeePayments) {
          <mat-tab label="Employee & Salary Payments">
            <div class="pt-3">
              <table class="table table-bordered table-sm">
                <thead class="table-light">
                  <tr>
                    <th>Ref #</th>
                    <th>Recipient</th>
                    <th>Period</th>
                    <th class="text-end">Net Payable (₹)</th>
                    <th class="text-end">Paid (₹)</th>
                    <th class="text-end">Pending (₹)</th>
                    <th>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  @for (ep of employeePayments(); track ep.id) {
                    <tr>
                      <td>{{ ep.paymentReferenceNumber }}</td>
                      <td>{{ ep.recipientName }}</td>
                      <td>{{ ep.salaryPeriod || '-' }}</td>
                      <td class="text-end">₹{{ ep.netPayableAmount | number: '1.2-2' }}</td>
                      <td class="text-end text-success">₹{{ ep.paidAmount | number: '1.2-2' }}</td>
                      <td class="text-end text-danger">₹{{ ep.pendingAmount | number: '1.2-2' }}</td>
                      <td>
                        <button mat-stroked-button color="primary" (click)="downloadEmployeeReceipt(ep.id, ep.paymentReferenceNumber)">PDF</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </mat-tab>
        }
      </mat-tab-group>
    </div>
  `
})
export class PaymentsComponent implements OnInit {
  private readonly ops = inject(OperationsService);
  private readonly orderService = inject(QuotationOrderService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);

  readonly isAdmin = this.authService.hasRole(['Admin']);
  readonly isStaff = this.authService.hasRole(['Admin', 'Manager']);
  readonly canViewCustomerPayments = this.authService.hasRole(['Customer', 'Manager', 'Admin']);
  readonly canViewEmployeePayments = this.authService.hasRole(['Employee', 'Manager', 'Admin']);

  readonly orders = signal<OrderListItemDto[]>([]);
  readonly orderSummary = signal<OrderPaymentSummaryDto | null>(null);
  readonly employeePayments = signal<EmployeePaymentDto[]>([]);

  readonly custPayForm = this.fb.nonNullable.group({
    amount: [10000, [Validators.required, Validators.min(1)]],
    paymentType: [1, Validators.required],
    paymentMethod: [2, Validators.required],
    transactionReference: [''],
    transactionStatus: [2]
  });

  ngOnInit(): void {
    if (this.canViewCustomerPayments) {
      this.orderService.getOrders(1, 50).subscribe((r) => r.data && this.orders.set(r.data.items));
    }
    if (this.canViewEmployeePayments) {
      this.ops.getEmployeePayments().subscribe((r) => r.data && this.employeePayments.set(r.data));
    }
  }

  loadOrderPayments(orderId: string): void {
    this.ops.getOrderPayments(orderId).subscribe((r) => this.orderSummary.set(r.data));
  }

  recordCustomerPayment(orderId: string): void {
    if (this.custPayForm.invalid) return;
    this.ops.recordCustomerPayment({ orderId, ...this.custPayForm.getRawValue() }).subscribe({
      next: () => {
        this.toast.success('Payment recorded.');
        this.loadOrderPayments(orderId);
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  reverse(paymentId: string, orderId: string): void {
    const reason = prompt('Enter reversal reason:');
    if (!reason) return;
    this.ops.reverseCustomerPayment(paymentId, reason).subscribe({
      next: () => {
        this.toast.success('Payment reversed.');
        this.loadOrderPayments(orderId);
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  downloadCustomerReceipt(paymentId: string, refNo: string): void {
    this.ops.downloadCustomerReceiptPdf(paymentId).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${refNo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  downloadEmployeeReceipt(paymentId: string, refNo: string): void {
    this.ops.downloadEmployeeReceiptPdf(paymentId).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${refNo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
