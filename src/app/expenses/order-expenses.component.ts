import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { NotificationToastService } from '../core/services/notification-toast.service';
import { OperationsService, OrderProfitSummaryDto } from '../core/services/operations.service';

@Component({
  selector: 'smc-order-expenses',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">Order Expenses & Profit</h2>

      @if (summary(); as s) {
        <div class="row g-3 mb-4">
          <div class="col-md-3"><div class="border rounded p-3">Revenue: <strong>₹{{ s.totalRevenue | number: '1.2-2' }}</strong></div></div>
          <div class="col-md-3"><div class="border rounded p-3">Est. Expenses: <strong>₹{{ s.totalEstimatedExpenses | number: '1.2-2' }}</strong></div></div>
          <div class="col-md-3"><div class="border rounded p-3 text-danger">Actual Expenses: <strong>₹{{ s.totalActualExpenses | number: '1.2-2' }}</strong></div></div>
          <div class="col-md-3"><div class="border rounded p-3 text-success">Actual Profit: <strong>₹{{ s.actualProfit | number: '1.2-2' }} ({{ s.profitPercentage }}%)</strong></div></div>
        </div>

        <form [formGroup]="form" (ngSubmit)="addExpense()" class="border rounded p-3 mb-4 bg-light">
          <h3 class="h6 fw-semibold mb-3">Add Order Expense</h3>
          <div class="row g-2">
            <div class="col-md-3">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Category</mat-label>
                <mat-select formControlName="category">
                  <mat-option [value]="1">Grocery</mat-option>
                  <mat-option [value]="2">Employee Wages</mat-option>
                  <mat-option [value]="3">Manager Expenses</mat-option>
                  <mat-option [value]="4">Transportation</mat-option>
                  <mat-option [value]="5">Fuel</mat-option>
                  <mat-option [value]="6">Equipment Rental</mat-option>
                  <mat-option [value]="7">Disposable Items</mat-option>
                  <mat-option [value]="8">Gas & Cooking Fuel</mat-option>
                  <mat-option [value]="9">Water</mat-option>
                  <mat-option [value]="10">Miscellaneous</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
            <div class="col-md-3">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Description</mat-label>
                <input matInput formControlName="description" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Date</mat-label>
                <input matInput type="date" formControlName="expenseDate" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Est. (₹)</mat-label>
                <input matInput type="number" formControlName="estimatedAmount" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Actual (₹)</mat-label>
                <input matInput type="number" formControlName="actualAmount" />
              </mat-form-field>
            </div>
          </div>
          <button mat-flat-button class="smc-btn-primary" type="submit">Add Expense</button>
        </form>

        <table class="table table-bordered table-sm">
          <thead class="table-light">
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th class="text-end">Estimated (₹)</th>
              <th class="text-end">Actual (₹)</th>
            </tr>
          </thead>
          <tbody>
            @for (e of s.expenses; track e.id) {
              <tr>
                <td>{{ e.expenseDate }}</td>
                <td>{{ e.description }}</td>
                <td class="text-end">₹{{ e.estimatedAmount | number: '1.2-2' }}</td>
                <td class="text-end">₹{{ e.actualAmount | number: '1.2-2' }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `
})
export class OrderExpensesComponent implements OnInit {
  readonly orderId = input.required<string>();
  private readonly ops = inject(OperationsService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);

  readonly summary = signal<OrderProfitSummaryDto | null>(null);

  readonly form = this.fb.nonNullable.group({
    category: [1, Validators.required],
    description: ['', Validators.required],
    expenseDate: [new Date().toISOString().slice(0, 10), Validators.required],
    estimatedAmount: [0, Validators.required],
    actualAmount: [0, Validators.required],
    paymentMethod: [1]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.ops.getOrderProfit(this.orderId()).subscribe((r) => r.data && this.summary.set(r.data));
  }

  addExpense(): void {
    if (this.form.invalid) return;
    this.ops.addOrderExpense({ orderId: this.orderId(), ...this.form.getRawValue() }).subscribe({
      next: () => {
        this.toast.success('Expense added.');
        this.form.patchValue({ description: '', estimatedAmount: 0, actualAmount: 0 });
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }
}
