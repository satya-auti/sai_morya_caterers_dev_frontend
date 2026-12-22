import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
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
  imports: [
    CommonModule,
    RouterLink,
    MatTabsModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="smc-card p-4">
      <div class="smc-action-bar mb-3">
        <div>
          <h2 class="smc-brand-heading h4 mb-1">Orders</h2>
          <small class="text-muted">Manage tentative, confirmed, upcoming, active, and completed catering events</small>
        </div>
        @if (isStaff) {
          <a mat-flat-button class="smc-btn-primary" routerLink="/orders/new">
            <mat-icon>add</mat-icon> New Manual Order
          </a>
        }
      </div>

      <mat-tab-group (selectedIndexChange)="onTabChange($event)">
        @for (tab of tabs; track tab.key) {
          <mat-tab [label]="tab.label" />
        }
      </mat-tab-group>

      <div class="pt-3">
        <div class="smc-filter-bar">
          <div class="row g-2 align-items-center">
            <div class="col-md-5">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Search order #, function, city, or customer</mat-label>
                <mat-icon matPrefix class="text-muted me-1">search</mat-icon>
                <input matInput [value]="searchTerm()" (input)="onSearch($any($event.target).value)" />
              </mat-form-field>
            </div>
          </div>
        </div>

        @if (items().length === 0) {
          <div class="smc-empty-state">
            <mat-icon>assignment_turned_in</mat-icon>
            <div class="fw-semibold">No orders in this category</div>
            <small>Try switching tabs or clearing your search filter.</small>
          </div>
        } @else {
          <div class="table-responsive">
            <table mat-table [dataSource]="items()" class="w-100">
              <ng-container matColumnDef="orderNumber">
                <th mat-header-cell *matHeaderCellDef>Order #</th>
                <td mat-cell *matCellDef="let o">
                  <a [routerLink]="['/orders', o.id]" class="fw-semibold text-decoration-none" style="color: var(--smc-primary);">
                    {{ o.orderNumber }}
                  </a>
                </td>
              </ng-container>
              <ng-container matColumnDef="functionName">
                <th mat-header-cell *matHeaderCellDef>Function</th>
                <td mat-cell *matCellDef="let o">
                  <div class="fw-medium">{{ o.functionName }}</div>
                  <small class="text-muted">{{ o.functionTypeName }} • {{ o.villageOrCity }}</small>
                </td>
              </ng-container>
              <ng-container matColumnDef="customer">
                <th mat-header-cell *matHeaderCellDef>Customer</th>
                <td mat-cell *matCellDef="let o">
                  <div>{{ o.customerName }}</div>
                  <small class="text-muted">{{ o.customerMobile }}</small>
                </td>
              </ng-container>
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef>Event Date</th>
                <td mat-cell *matCellDef="let o">{{ o.functionStartDate }}</td>
              </ng-container>
              <ng-container matColumnDef="amount">
                <th mat-header-cell *matHeaderCellDef>Amount</th>
                <td mat-cell *matCellDef="let o" class="fw-semibold">₹{{ o.totalAmount | number: '1.2-2' }}</td>
              </ng-container>
              <ng-container matColumnDef="orderStatus">
                <th mat-header-cell *matHeaderCellDef>Order Status</th>
                <td mat-cell *matCellDef="let o">
                  <span [ngClass]="orderBadgeClass(o.orderStatus)">{{ orderStatusLabels[o.orderStatus] }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="paymentStatus">
                <th mat-header-cell *matHeaderCellDef>Payment</th>
                <td mat-cell *matCellDef="let o">
                  <span [ngClass]="paymentBadgeClass(o.paymentStatus)">{{ paymentStatusLabels[o.paymentStatus] }}</span>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="['orderNumber', 'functionName', 'customer', 'date', 'amount', 'orderStatus', 'paymentStatus']"></tr>
              <tr mat-row *matRowDef="let row; columns: ['orderNumber', 'functionName', 'customer', 'date', 'amount', 'orderStatus', 'paymentStatus']"></tr>
            </table>
          </div>
        }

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

  orderBadgeClass(status: number): string {
    if (status === 6 || status === 10) return 'smc-badge smc-badge-success';
    if (status === 11 || status === 12) return 'smc-badge smc-badge-danger';
    if (status === 5) return 'smc-badge smc-badge-warning';
    return 'smc-badge smc-badge-info';
  }

  paymentBadgeClass(status: number): string {
    if (status === 3) return 'smc-badge smc-badge-success';
    if (status === 2) return 'smc-badge smc-badge-warning';
    if (status === 1) return 'smc-badge smc-badge-danger';
    return 'smc-badge smc-badge-muted';
  }
}
