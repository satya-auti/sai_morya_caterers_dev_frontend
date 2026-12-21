import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { InquiryService } from '../core/services/inquiry.service';
import { AuthService } from '../core/services/auth.service';
import { INQUIRY_STATUS_LABELS, InquiryListItemDto } from '../core/models/catering.models';

@Component({
  selector: 'smc-inquiry-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
      <h2 class="smc-brand-heading h4 mb-0">
        {{ isCustomer ? 'My Catering Inquiries' : 'All Customer Inquiries' }}
      </h2>
      @if (isCustomer) {
        <a mat-flat-button class="smc-btn-primary" routerLink="/inquiries/new">New Inquiry</a>
      }
    </div>

    <div class="smc-card p-3">
      <div class="row g-2 mb-3">
        <div class="col-md-5">
          <mat-form-field appearance="outline" class="w-100 smc-search-field">
            <mat-label>Search inquiry #, function, city, or customer</mat-label>
            <input matInput [value]="searchTerm()" (input)="onSearch($any($event.target).value)" />
          </mat-form-field>
        </div>
        <div class="col-md-3">
          <mat-form-field appearance="outline" class="w-100">
            <mat-label>Status</mat-label>
            <mat-select [value]="statusFilter()" (selectionChange)="statusFilter.set($event.value); load()">
              <mat-option [value]="null">All Statuses</mat-option>
              @for (entry of statusEntries; track entry[0]) {
                <mat-option [value]="+entry[0]">{{ entry[1] }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <div class="table-responsive">
        <table mat-table [dataSource]="items()" class="w-100">
          <ng-container matColumnDef="inquiryNumber">
            <th mat-header-cell *matHeaderCellDef>Inquiry #</th>
            <td mat-cell *matCellDef="let i">
              <a [routerLink]="['/inquiries', i.id]" class="fw-semibold text-decoration-none">{{ i.inquiryNumber }}</a>
            </td>
          </ng-container>
          <ng-container matColumnDef="functionName">
            <th mat-header-cell *matHeaderCellDef>Function</th>
            <td mat-cell *matCellDef="let i">{{ i.functionName }} ({{ i.functionTypeName }})</td>
          </ng-container>
          <ng-container matColumnDef="customer">
            <th mat-header-cell *matHeaderCellDef>Customer</th>
            <td mat-cell *matCellDef="let i">{{ i.customerName }}</td>
          </ng-container>
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Date</th>
            <td mat-cell *matCellDef="let i">{{ i.functionStartDate }}</td>
          </ng-container>
          <ng-container matColumnDef="guests">
            <th mat-header-cell *matHeaderCellDef>Guests</th>
            <td mat-cell *matCellDef="let i">{{ i.expectedTotalGuests }} ({{ i.mealCount }} meals)</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let i">
              <span class="badge bg-info text-dark">{{ statusLabels[i.status] }}</span>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="['inquiryNumber', 'functionName', 'customer', 'date', 'guests', 'status']"></tr>
          <tr mat-row *matRowDef="let row; columns: ['inquiryNumber', 'functionName', 'customer', 'date', 'guests', 'status']"></tr>
        </table>
      </div>

      <mat-paginator
        [length]="totalCount()"
        [pageSize]="pageSize()"
        [pageIndex]="pageNumber() - 1"
        [pageSizeOptions]="[10, 20, 50]"
        (page)="onPageChange($event)" />
    </div>
  `
})
export class InquiryListComponent implements OnInit {
  private readonly inquiryService = inject(InquiryService);
  private readonly authService = inject(AuthService);

  readonly isCustomer = this.authService.primaryRole() === 'Customer';
  readonly statusLabels = INQUIRY_STATUS_LABELS;
  readonly statusEntries = Object.entries(INQUIRY_STATUS_LABELS);

  readonly items = signal<InquiryListItemDto[]>([]);
  readonly totalCount = signal(0);
  readonly pageNumber = signal(1);
  readonly pageSize = signal(20);
  readonly searchTerm = signal('');
  readonly statusFilter = signal<number | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.inquiryService
      .getInquiries({
        pageNumber: this.pageNumber(),
        pageSize: this.pageSize(),
        searchTerm: this.searchTerm(),
        status: this.statusFilter()
      })
      .subscribe((res) => {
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

  onPageChange(event: PageEvent): void {
    this.pageNumber.set(event.pageIndex + 1);
    this.pageSize.set(event.pageSize);
    this.load();
  }
}
