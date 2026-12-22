import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import {
  QUOTATION_STATUS_LABELS,
  QuotationListItemDto,
  QuotationOrderService
} from '../core/services/quotation-order.service';

@Component({
  selector: 'smc-quotation-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatInputModule, MatIconModule],
  template: `
    <div class="smc-card p-4">
      <div class="smc-action-bar mb-3">
        <div>
          <h2 class="smc-brand-heading h4 mb-1">Quotations</h2>
          <small class="text-muted">Review estimates, download PDFs, and convert approved quotes to orders</small>
        </div>
      </div>

      <div class="smc-filter-bar">
        <div class="row g-2 align-items-center">
          <div class="col-md-5">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Search quotation #, customer, or inquiry #</mat-label>
              <mat-icon matPrefix class="text-muted me-1">search</mat-icon>
              <input matInput [value]="searchTerm()" (input)="onSearch($any($event.target).value)" />
            </mat-form-field>
          </div>
        </div>
      </div>

      @if (items().length === 0) {
        <div class="smc-empty-state">
          <mat-icon>request_quote</mat-icon>
          <div class="fw-semibold">No quotations found</div>
          <small>Quotations prepared for inquiries will appear here.</small>
        </div>
      } @else {
        <div class="table-responsive">
          <table mat-table [dataSource]="items()" class="w-100">
            <ng-container matColumnDef="number">
              <th mat-header-cell *matHeaderCellDef>Quotation #</th>
              <td mat-cell *matCellDef="let q">
                <a [routerLink]="['/quotations', q.id]" class="fw-semibold text-decoration-none" style="color: var(--smc-primary);">
                  {{ q.quotationNumber }} (v{{ q.version }})
                </a>
              </td>
            </ng-container>
            <ng-container matColumnDef="customer">
              <th mat-header-cell *matHeaderCellDef>Customer</th>
              <td mat-cell *matCellDef="let q">
                <div>{{ q.customerName }}</div>
                <small class="text-muted">{{ q.customerMobile }}</small>
              </td>
            </ng-container>
            <ng-container matColumnDef="validUntil">
              <th mat-header-cell *matHeaderCellDef>Valid Until</th>
              <td mat-cell *matCellDef="let q">{{ q.validUntilDate }}</td>
            </ng-container>
            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef>Final Amount</th>
              <td mat-cell *matCellDef="let q" class="fw-semibold">₹{{ q.finalAmount | number: '1.2-2' }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let q">
                <span [ngClass]="statusBadgeClass(q.status)">{{ statusLabels[q.status] }}</span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="['number', 'customer', 'validUntil', 'amount', 'status']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['number', 'customer', 'validUntil', 'amount', 'status']"></tr>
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
  `
})
export class QuotationListComponent implements OnInit {
  private readonly service = inject(QuotationOrderService);
  readonly statusLabels = QUOTATION_STATUS_LABELS;

  readonly items = signal<QuotationListItemDto[]>([]);
  readonly totalCount = signal(0);
  readonly pageNumber = signal(1);
  readonly pageSize = signal(20);
  readonly searchTerm = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getQuotations(this.pageNumber(), this.pageSize(), this.searchTerm()).subscribe((res) => {
      if (res.data) {
        this.items.set(res.data.items);
        this.totalCount.set(res.data.totalCount);
      }
    });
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

  statusBadgeClass(status: number): string {
    if (status === 4) return 'smc-badge smc-badge-success';
    if (status === 5 || status === 6) return 'smc-badge smc-badge-danger';
    if (status === 2 || status === 3) return 'smc-badge smc-badge-warning';
    return 'smc-badge smc-badge-muted';
  }
}
