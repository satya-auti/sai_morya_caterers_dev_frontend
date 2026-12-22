import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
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
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="smc-card p-4">
      <div class="smc-action-bar mb-3">
        <div>
          <h2 class="smc-brand-heading h4 mb-1">
            {{ isCustomer ? 'My Catering Inquiries' : 'All Customer Inquiries' }}
          </h2>
          <small class="text-muted">Track event requests, guest counts, and quotation progress</small>
        </div>
        @if (isCustomer) {
          <a mat-flat-button class="smc-btn-primary" routerLink="/inquiries/new">
            <mat-icon>add</mat-icon> New Inquiry
          </a>
        }
      </div>

      <div class="smc-filter-bar">
        <div class="row g-2 align-items-center">
          <div class="col-md-5">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Search inquiry #, function, city, or customer</mat-label>
              <mat-icon matPrefix class="text-muted me-1">search</mat-icon>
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
      </div>

      @if (items().length === 0) {
        <div class="smc-empty-state">
          <mat-icon>event_note</mat-icon>
          <div class="fw-semibold">No inquiries found</div>
          <small>Try adjusting your search or status filter.</small>
        </div>
      } @else {
        <div class="table-responsive">
          <table mat-table [dataSource]="items()" class="w-100">
            <ng-container matColumnDef="inquiryNumber">
              <th mat-header-cell *matHeaderCellDef>Inquiry #</th>
              <td mat-cell *matCellDef="let i">
                <a [routerLink]="['/inquiries', i.id]" class="fw-semibold text-decoration-none" style="color: var(--smc-primary);">
                  {{ i.inquiryNumber }}
                </a>
              </td>
            </ng-container>
            <ng-container matColumnDef="functionName">
              <th mat-header-cell *matHeaderCellDef>Function</th>
              <td mat-cell *matCellDef="let i">
                <div class="fw-medium">{{ i.functionName }}</div>
                <small class="text-muted">{{ i.functionTypeName }} • {{ i.villageOrCity }}</small>
              </td>
            </ng-container>
            <ng-container matColumnDef="customer">
              <th mat-header-cell *matHeaderCellDef>Customer</th>
              <td mat-cell *matCellDef="let i">
                <div>{{ i.customerName }}</div>
                <small class="text-muted">{{ i.customerMobile }}</small>
              </td>
            </ng-container>
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Event Date</th>
              <td mat-cell *matCellDef="let i">{{ i.functionStartDate }}</td>
            </ng-container>
            <ng-container matColumnDef="guests">
              <th mat-header-cell *matHeaderCellDef>Guests</th>
              <td mat-cell *matCellDef="let i">{{ i.expectedTotalGuests }} ({{ i.mealCount }} meals)</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let i">
                <span [ngClass]="statusBadgeClass(i.status)">{{ statusLabels[i.status] }}</span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="['inquiryNumber', 'functionName', 'customer', 'date', 'guests', 'status']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['inquiryNumber', 'functionName', 'customer', 'date', 'guests', 'status']"></tr>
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

  onPage(event: PageEvent): void {
    this.pageNumber.set(event.pageIndex + 1);
    this.pageSize.set(event.pageSize);
    this.load();
  }

  statusBadgeClass(status: number): string {
    if (status === 5) return 'smc-badge smc-badge-success';
    if (status === 6 || status === 7) return 'smc-badge smc-badge-danger';
    if (status === 3 || status === 4) return 'smc-badge smc-badge-warning';
    return 'smc-badge smc-badge-info';
  }
}
