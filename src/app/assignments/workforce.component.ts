import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/services/auth.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import { AssignmentDto, EmployeeOptionDto, OperationsService } from '../core/services/operations.service';
import { OrderListItemDto, QuotationOrderService } from '../core/services/quotation-order.service';

@Component({
  selector: 'smc-workforce',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">
        {{ isStaff ? 'Employee Assignments & Workforce' : 'My Assigned Orders' }}
      </h2>

      @if (isStaff) {
        <form [formGroup]="form" (ngSubmit)="assign()" class="border rounded p-3 mb-4 bg-light">
          <h3 class="h6 fw-semibold mb-3">Assign Employee to Order</h3>
          <div class="row g-2">
            <div class="col-md-3">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Order</mat-label>
                <mat-select formControlName="orderId">
                  @for (o of orders(); track o.id) {
                    <mat-option [value]="o.id">{{ o.orderNumber }} - {{ o.functionName }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
            <div class="col-md-3">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Employee</mat-label>
                <mat-select formControlName="employeeId">
                  @for (e of employees(); track e.employeeProfileId) {
                    <mat-option [value]="e.employeeProfileId">{{ e.fullName }} (₹{{ e.defaultDailyRate }}/day)</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Role for Event</mat-label>
                <input matInput formControlName="roleForEvent" placeholder="Head Cook / Server" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Work Date</mat-label>
                <input matInput type="date" formControlName="workDate" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Location</mat-label>
                <input matInput formControlName="assignedLocation" />
              </mat-form-field>
            </div>
          </div>
          <button mat-flat-button class="smc-btn-primary" type="submit">Assign Employee</button>
        </form>
      }

      <div class="table-responsive">
        <table class="table table-bordered align-middle">
          <thead class="table-light">
            <tr>
              <th>Order #</th>
              <th>Function</th>
              <th>Employee</th>
              <th>Role</th>
              <th>Work Date</th>
              <th>Location</th>
              <th class="text-end">Daily Rate (₹)</th>
              <th class="text-end">Est. Pay (₹)</th>
            </tr>
          </thead>
          <tbody>
            @for (a of assignments(); track a.id) {
              <tr>
                <td>{{ a.orderNumber }}</td>
                <td>{{ a.functionName }}</td>
                <td>{{ a.employeeName }}</td>
                <td>{{ a.roleForEvent }}</td>
                <td>{{ a.workDate }}</td>
                <td>{{ a.assignedLocation }}</td>
                <td class="text-end">₹{{ a.dailyRate | number: '1.2-2' }}</td>
                <td class="text-end fw-semibold">₹{{ a.totalEstimatedPayment | number: '1.2-2' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class WorkforceComponent implements OnInit {
  private readonly ops = inject(OperationsService);
  private readonly orderService = inject(QuotationOrderService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);

  readonly isStaff = this.authService.hasRole(['Admin', 'Manager']);
  readonly assignments = signal<AssignmentDto[]>([]);
  readonly employees = signal<EmployeeOptionDto[]>([]);
  readonly orders = signal<OrderListItemDto[]>([]);

  readonly form = this.fb.nonNullable.group({
    orderId: ['', Validators.required],
    employeeId: ['', Validators.required],
    roleForEvent: ['', Validators.required],
    workDate: ['', Validators.required],
    assignedLocation: ['', Validators.required],
    travelAllowance: [0],
    additionalAllowance: [0]
  });

  ngOnInit(): void {
    this.load();
    if (this.isStaff) {
      this.ops.getEmployees().subscribe((r) => r.data && this.employees.set(r.data));
      this.orderService.getOrders(1, 50).subscribe((r) => r.data && this.orders.set(r.data.items));
    }
  }

  load(): void {
    this.ops.getAssignments().subscribe((r) => r.data && this.assignments.set(r.data));
  }

  assign(): void {
    if (this.form.invalid) return;
    this.ops.assignEmployee(this.form.getRawValue()).subscribe({
      next: (res) => {
        if (res.data?.hasOverlapWarning) {
          this.toast.error(res.message);
        } else {
          this.toast.success(res.message);
        }
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Assignment failed.')
    });
  }
}
