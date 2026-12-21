import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BusinessReportDto, OperationsService } from '../core/services/operations.service';

@Component({
  selector: 'smc-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="smc-card p-4">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h2 class="smc-brand-heading h4 mb-0">Business & Profit Reports</h2>
        <div class="d-flex gap-2">
          <button mat-stroked-button color="primary" (click)="exportPdf()">Export PDF</button>
          <button mat-stroked-button color="primary" (click)="exportExcel()">Export Excel</button>
        </div>
      </div>

      <div class="row g-2 align-items-center mb-4">
        <div class="col-md-3">
          <mat-form-field appearance="outline" class="w-100">
            <mat-label>From Date</mat-label>
            <input matInput type="date" [(ngModel)]="fromDate" />
          </mat-form-field>
        </div>
        <div class="col-md-3">
          <mat-form-field appearance="outline" class="w-100">
            <mat-label>To Date</mat-label>
            <input matInput type="date" [(ngModel)]="toDate" />
          </mat-form-field>
        </div>
        <div class="col-md-2">
          <button mat-flat-button class="smc-btn-primary w-100" (click)="load()">Apply Filter</button>
        </div>
      </div>

      @if (report(); as r) {
        <div class="row g-3 mb-4">
          <div class="col-md-3"><div class="border rounded p-3">Orders: <strong>{{ r.totalOrders }}</strong></div></div>
          <div class="col-md-3"><div class="border rounded p-3">Revenue: <strong>₹{{ r.totalRevenue | number: '1.2-2' }}</strong></div></div>
          <div class="col-md-3"><div class="border rounded p-3">Expenses: <strong>₹{{ r.totalExpenses | number: '1.2-2' }}</strong></div></div>
          <div class="col-md-3"><div class="border rounded p-3 text-success">Net Profit: <strong>₹{{ r.netProfit | number: '1.2-2' }}</strong></div></div>
        </div>

        <div class="table-responsive">
          <table class="table table-bordered table-sm">
            <thead class="table-light">
              <tr>
                <th>Order #</th>
                <th>Function</th>
                <th>Customer</th>
                <th>Date</th>
                <th class="text-end">Revenue (₹)</th>
                <th class="text-end">Expenses (₹)</th>
                <th class="text-end">Profit (₹)</th>
              </tr>
            </thead>
            <tbody>
              @for (row of r.rows; track row.orderNumber) {
                <tr>
                  <td>{{ row.orderNumber }}</td>
                  <td>{{ row.functionName }}</td>
                  <td>{{ row.customerName }}</td>
                  <td>{{ row.functionDate }}</td>
                  <td class="text-end">₹{{ row.revenue | number: '1.2-2' }}</td>
                  <td class="text-end">₹{{ row.actualExpenses | number: '1.2-2' }}</td>
                  <td class="text-end fw-semibold">₹{{ row.profit | number: '1.2-2' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class ReportsComponent implements OnInit {
  private readonly ops = inject(OperationsService);

  fromDate = '2026-01-01';
  toDate = '2027-12-31';
  readonly report = signal<BusinessReportDto | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.ops.getBusinessReport(this.fromDate, this.toDate).subscribe((res) => res.data && this.report.set(res.data));
  }

  exportExcel(): void {
    this.ops.downloadBusinessReportExcel(this.fromDate, this.toDate).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Business-Report-${this.fromDate}-${this.toDate}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  exportPdf(): void {
    this.ops.downloadBusinessReportPdf(this.fromDate, this.toDate).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Business-Report-${this.fromDate}-${this.toDate}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
