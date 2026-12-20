import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  QUOTATION_STATUS_LABELS,
  QuotationListItemDto,
  QuotationOrderService
} from '../core/services/quotation-order.service';

@Component({
  selector: 'smc-quotation-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">Quotations</h2>

      <mat-form-field appearance="outline" class="w-100 mb-3" style="max-width: 420px;">
        <mat-label>Search quotation #, customer, or inquiry #</mat-label>
        <input matInput [value]="searchTerm()" (input)="onSearch($any($event.target).value)" />
      </mat-form-field>

      <div class="table-responsive">
        <table mat-table [dataSource]="items()" class="w-100">
          <ng-container matColumnDef="number">
            <th mat-header-cell *matHeaderCellDef>Quotation #</th>
            <td mat-cell *matCellDef="let q">
              <a [routerLink]="['/quotations', q.id]" class="fw-semibold text-decoration-none">
                {{ q.quotationNumber }} (v{{ q.version }})
              </a>
            </td>
          </ng-container>
          <ng-container matColumnDef="customer">
            <th mat-header-cell *matHeaderCellDef>Customer</th>
            <td mat-cell *matCellDef="let q">{{ q.customerName }}</td>
          </ng-container>
          <ng-container matColumnDef="validUntil">
            <th mat-header-cell *matHeaderCellDef>Valid Until</th>
            <td mat-cell *matCellDef="let q">{{ q.validUntilDate }}</td>
          </ng-container>
          <ng-container matColumnDef="amount">
            <th mat-header-cell *matHeaderCellDef>Final Amount</th>
            <td mat-cell *matCellDef="let q">₹{{ q.finalAmount | number: '1.2-2' }}</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let q">
              <span class="badge bg-warning text-dark">{{ statusLabels[q.status] }}</span>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="['number', 'customer', 'validUntil', 'amount', 'status']"></tr>
          <tr mat-row *matRowDef="let row; columns: ['number', 'customer', 'validUntil', 'amount', 'status']"></tr>
        </table>
      </div>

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
}
