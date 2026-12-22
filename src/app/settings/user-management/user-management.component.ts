import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../../core/models/api-response.model';
import { UserListItem } from '../../core/models/auth.models';
import { NotificationToastService } from '../../core/services/notification-toast.service';

@Component({
  selector: 'smc-user-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="smc-action-bar mb-3">
      <h2 class="smc-brand-heading h4 mb-0">User Management</h2>
      <button mat-flat-button class="smc-btn-primary" (click)="showCreateForm.set(!showCreateForm())">
        <mat-icon>{{ showCreateForm() ? 'close' : 'person_add' }}</mat-icon>
        {{ showCreateForm() ? 'Close Form' : 'Create User' }}
      </button>
    </div>

    @if (showCreateForm()) {
      <div class="smc-card p-4 mb-4">
        <h3 class="h6 fw-semibold mb-3">Create Manager / Employee / Admin / Customer</h3>
        <form [formGroup]="createForm" (ngSubmit)="createUser()">
          <div class="row g-3">
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>First Name</mat-label>
                <input matInput formControlName="firstName" />
              </mat-form-field>
            </div>
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Last Name</mat-label>
                <input matInput formControlName="lastName" />
              </mat-form-field>
            </div>
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Role</mat-label>
                <mat-select formControlName="role">
                  <mat-option [value]="2">Manager</mat-option>
                  <mat-option [value]="3">Employee</mat-option>
                  <mat-option [value]="4">Admin</mat-option>
                  <mat-option [value]="1">Customer</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Email</mat-label>
                <input matInput type="email" formControlName="email" />
              </mat-form-field>
            </div>
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Primary Mobile</mat-label>
                <input matInput formControlName="primaryMobile" />
              </mat-form-field>
            </div>
            <div class="col-md-4">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Temporary Password</mat-label>
                <input matInput type="password" formControlName="password" />
              </mat-form-field>
            </div>
          </div>
          <button mat-flat-button class="smc-btn-secondary mt-2" type="submit">Save User</button>
        </form>
      </div>
    }

    <div class="smc-card p-4 mb-3">
      <div class="smc-filter-bar">
        <div class="row g-2 align-items-center">
          <div class="col-md-5">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Search name, email, or mobile</mat-label>
              <mat-icon matPrefix class="text-muted me-1">search</mat-icon>
              <input matInput [value]="searchTerm()" (input)="onSearch($any($event.target).value)" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Filter by Role</mat-label>
              <mat-select [value]="roleFilter()" (selectionChange)="roleFilter.set($event.value); loadUsers()">
                <mat-option [value]="null">All Roles</mat-option>
                <mat-option [value]="1">Customer</mat-option>
                <mat-option [value]="2">Manager</mat-option>
                <mat-option [value]="3">Employee</mat-option>
                <mat-option [value]="4">Admin</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </div>
      </div>

      <div class="table-responsive">
        <table mat-table [dataSource]="users()" class="w-100">
          <ng-container matColumnDef="fullName">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let u">{{ u.fullName }}</td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let u">{{ u.email }}</td>
          </ng-container>
          <ng-container matColumnDef="mobile">
            <th mat-header-cell *matHeaderCellDef>Mobile</th>
            <td mat-cell *matCellDef="let u">{{ u.primaryMobile }}</td>
          </ng-container>
          <ng-container matColumnDef="roles">
            <th mat-header-cell *matHeaderCellDef>Role</th>
            <td mat-cell *matCellDef="let u">
              <span class="badge bg-secondary">{{ u.roles.join(', ') }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let u">
              <span class="badge" [ngClass]="u.status === 1 ? 'bg-success' : 'bg-danger'">
                {{ u.status === 1 ? 'Active' : 'Inactive' }}
              </span>
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let u">
              <button mat-stroked-button color="primary" (click)="toggleStatus(u)">
                {{ u.status === 1 ? 'Deactivate' : 'Activate' }}
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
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
export class UserManagementComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  readonly displayedColumns = ['fullName', 'email', 'mobile', 'roles', 'status', 'actions'];
  readonly users = signal<UserListItem[]>([]);
  readonly totalCount = signal(0);
  readonly pageNumber = signal(1);
  readonly pageSize = signal(20);
  readonly searchTerm = signal('');
  readonly roleFilter = signal<number | null>(null);
  readonly showCreateForm = signal(false);

  readonly createForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    primaryMobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    role: [2, Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    let params = new HttpParams()
      .set('pageNumber', this.pageNumber())
      .set('pageSize', this.pageSize());

    if (this.searchTerm()) {
      params = params.set('searchTerm', this.searchTerm());
    }
    if (this.roleFilter() !== null) {
      params = params.set('role', this.roleFilter()!);
    }

    this.http.get<ApiResponse<PagedResult<UserListItem>>>(this.baseUrl, { params }).subscribe({
      next: (res) => {
        if (res.data) {
          this.users.set(res.data.items);
          this.totalCount.set(res.data.totalCount);
        }
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed to load users.')
    });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
    this.pageNumber.set(1);
    this.loadUsers();
  }

  onPageChange(event: PageEvent): void {
    this.pageNumber.set(event.pageIndex + 1);
    this.pageSize.set(event.pageSize);
    this.loadUsers();
  }

  createUser(): void {
    if (this.createForm.invalid) return;
    this.http.post<ApiResponse<UserListItem>>(this.baseUrl, this.createForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('User created successfully.');
        this.createForm.reset({ role: 2 });
        this.showCreateForm.set(false);
        this.loadUsers();
      },
      error: (err) => this.toast.error(err?.error?.errors?.[0] ?? err?.error?.message ?? 'Failed to create user.')
    });
  }

  toggleStatus(user: UserListItem): void {
    const newStatus = user.status === 1 ? 2 : 1;
    this.http.patch(`${this.baseUrl}/${user.id}/status`, { status: newStatus }).subscribe({
      next: () => {
        this.toast.success('User status updated.');
        this.loadUsers();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed to update status.')
    });
  }
}
