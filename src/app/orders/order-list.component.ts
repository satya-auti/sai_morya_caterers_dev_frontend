import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/services/auth.service';
import {
  ORDER_STATUS_LABELS,
  OrderListItemDto,
  PAYMENT_STATUS_LABELS,
  QuotationOrderService
} from '../core/services/quotation-order.service';

@Component({
  selector: 'smc-order-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatTabsModule, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="smc-card p-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="smc-brand-heading h4 mb-0">Orders</h2>
        @if (isStaff) {
          <a mat-flat-button class="smc-btn-primary" routerLink="/orders/new">+ New Manual Order</a>
        }
      </div>

      <mat-tab-group (selectedIndexChange)="onTabChange($event)">
        @for (tab of tabs; track tab.key) {
          <mat-tab [label]="tab.label" />
        }
      </mat-tab-group>

      <div class="pt-3">
        <mat-form-field appearance="outline" class="w-100 mb-3" style="max-width: 420px;">
          <mat-label>Search order #, function, city, or customer</mat-label>
          <input matInput [value]="searchTerm()" (input)="onSearch($any($event.target).value)" />
        </mat-form-field>

        <div class="table-responsive">
          <table mat-table [dataSource]="items()" class="w-100">
            <ng-container matColumnDef="orderNumber">
              <th mat-header-cell *matHeaderCellDef>Order #</th>
              <td mat-cell *matCellDef="let o">
                <a [routerLink]="['/orders', o.id]" class="fw-semibold text-decoration-none">{{ o.orderNumber }}</a>
              </td>
            </ng-container>
            <ng-container matColumnDef="functionName">
              <th mat-header-cell *matHeaderCellDef>Function</th>
              <td mat-cell *matCellDef="let o">{{ o.functionName }}</td>
            </ng-container>
            <ng-container matColumnDef="customer">
              <th mat-header-cell *matHeaderCellDef>Customer</th>
              <td mat-cell *matCellDef="let o">{{ o.customerName }}</td>
            </ng-container>
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let o">{{ o.functionStartDate }}</td>
            </ng-container>
            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef>Amount</th>
              <td mat-cell *matCellDef="let o">₹{{ o.totalAmount | number: '1.2-2' }}</td>
            </ng-container>
            <ng-container matColumnDef="orderStatus">
              <th mat-header-cell *matHeaderCellDef>Order Status</th>
              <td mat-cell *matCellDef="let o">
                <span class="badge bg-primary">{{ orderStatusLabels[o.orderStatus] }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="paymentStatus">
              <th mat-header-cell *matHeaderCellDef>Payment</th>
              <td mat-cell *matCellDef="let o">
                <span class="badge bg-secondary">{{ paymentStatusLabels[o.paymentStatus] }}</span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="['orderNumber', 'functionName', 'customer', 'date', 'amount', 'orderStatus', 'paymentStatus']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['orderNumber', 'functionName', 'customer', 'date', 'amount', 'orderStatus', 'paymentStatus']"></tr>
          </table>
        </div>

        <mat-paginator
          [length]="totalCount()"
          [pageSize]="pageSize()"
          [pageIndex]="pageNumber() - 1"
          [pageSizeOptions]="[10, 20, 50]"
          (page)="onPage($event)" />
      </div>
    </div>
  `
})
export class OrderListComponent implements OnInit {
  private readonly service = inject(QuotationOrderService);
  private readonly authService = inject(AuthService);
  readonly isStaff = this.authService.hasRole(['Admin', 'Manager']);
  readonly orderStatusLabels = ORDER_STATUS_LABELS;
  readonly paymentStatusLabels = PAYMENT_STATUS_LABELS;

  readonly tabs = [
    { key: '', label: 'All Orders' },
    { key: 'tentative', label: 'Tentative' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' }
  ];

  readonly items = signal<OrderListItemDto[]>([]);
  readonly totalCount = signal(0);
  readonly pageNumber = signal(1);
  readonly pageSize = signal(20);
  readonly classification = signal('');
  readonly searchTerm = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getOrders(this.pageNumber(), this.pageSize(), this.classification(), this.searchTerm()).subscribe((res) => {
      if (res.data) {
        this.items.set(res.data.items);
        this.totalCount.set(res.data.totalCount);
      }
    });
  }

  onTabChange(index: number): void {
    this.classification.set(this.tabs[index]?.key ?? '');
    this.pageNumber.set(1);
    this.load();
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.pageNumber.set(1);
    this.load();
  }

  onPage(event: PageEvent): void {
    this.pageNumber.set(event.pageIndex + 1);
    this.pageSize.set(event.pageSize);
    this.load();
  }
}
