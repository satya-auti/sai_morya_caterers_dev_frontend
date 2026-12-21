import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MenuService } from '../core/services/menu.service';
import { QuotationOrderService } from '../core/services/quotation-order.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import { FoodItemDto, FunctionTypeDto, MenuPackageDto } from '../core/models/catering.models';

@Component({
  selector: 'smc-order-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">Create Manual Order</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="row g-3 mb-3">
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Customer</mat-label>
              <mat-select formControlName="customerId">
                @for (c of customers(); track c.customerProfileId) {
                  <mat-option [value]="c.customerProfileId">{{ c.fullName }} ({{ c.customerCode }})</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Function Name</mat-label>
              <input matInput formControlName="functionName" />
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Function Type</mat-label>
              <mat-select formControlName="functionTypeId">
                @for (ft of functionTypes(); track ft.id) {
                  <mat-option [value]="ft.id">{{ ft.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Start Date</mat-label>
              <input matInput type="date" formControlName="functionStartDate" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>End Date</mat-label>
              <input matInput type="date" formControlName="functionEndDate" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Expected Guests</mat-label>
              <input matInput type="number" formControlName="expectedTotalGuests" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Initial Status</mat-label>
              <mat-select formControlName="initialStatus">
                <mat-option [value]="5">Tentative</mat-option>
                <mat-option [value]="6">Confirmed</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Venue Name</mat-label>
              <input matInput formControlName="venueName" />
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Venue Address</mat-label>
              <input matInput formControlName="venueAddress" />
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>City / Village</mat-label>
              <input matInput formControlName="villageOrCity" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Contact Person</mat-label>
              <input matInput formControlName="contactPersonName" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Contact Mobile</mat-label>
              <input matInput formControlName="contactMobile" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Required Advance (₹)</mat-label>
              <input matInput type="number" formControlName="requiredAdvanceAmount" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Discount (₹)</mat-label>
              <input matInput type="number" formControlName="discountAmount" />
            </mat-form-field>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-2">
          <h3 class="h6 fw-semibold mb-0">Meal Schedules</h3>
          <button mat-stroked-button color="primary" type="button" (click)="addMeal()">+ Add Meal</button>
        </div>

        <div formArrayName="mealSchedules" class="mb-3">
          @for (m of mealSchedules.controls; track $index) {
            <div [formGroupName]="$index" class="row g-2 border rounded p-2 mb-2 bg-light">
              <div class="col-md-2">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Date</mat-label>
                  <input matInput type="date" formControlName="mealDate" />
                </mat-form-field>
              </div>
              <div class="col-md-2">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Meal</mat-label>
                  <mat-select formControlName="mealType">
                    <mat-option [value]="2">Breakfast</mat-option>
                    <mat-option [value]="4">Lunch</mat-option>
                    <mat-option [value]="5">Evening Snacks</mat-option>
                    <mat-option [value]="6">Dinner</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
              <div class="col-md-2">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Guests</mat-label>
                  <input matInput type="number" formControlName="expectedGuests" />
                </mat-form-field>
              </div>
              <div class="col-md-2">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Rate (₹)</mat-label>
                  <input matInput type="number" formControlName="ratePerPerson" />
                </mat-form-field>
              </div>
              <div class="col-md-4">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Package (Optional)</mat-label>
                  <mat-select formControlName="menuPackageId">
                    <mat-option [value]="null">Custom</mat-option>
                    @for (p of packages(); track p.id) {
                      <mat-option [value]="p.id">{{ p.name }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>
            </div>
          }
        </div>

        <button mat-flat-button class="smc-btn-primary px-4" type="submit" [disabled]="submitting()">
          {{ submitting() ? 'Creating...' : 'Create Order' }}
        </button>
      </form>
    </div>
  `
})
export class OrderFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly orderService = inject(QuotationOrderService);
  private readonly menuService = inject(MenuService);
  private readonly toast = inject(NotificationToastService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly customers = signal<{ customerProfileId: string; customerCode: string; fullName: string; primaryMobile: string }[]>([]);
  readonly functionTypes = signal<FunctionTypeDto[]>([]);
  readonly packages = signal<MenuPackageDto[]>([]);
  readonly foodItems = signal<FoodItemDto[]>([]);

  readonly form = this.fb.nonNullable.group({
    customerId: ['', Validators.required],
    functionName: ['', Validators.required],
    functionTypeId: ['', Validators.required],
    functionStartDate: ['', Validators.required],
    functionEndDate: ['', Validators.required],
    venueName: ['', Validators.required],
    venueAddress: ['', Validators.required],
    villageOrCity: ['', Validators.required],
    taluka: ['Haveli'],
    district: ['Pune'],
    state: ['Maharashtra'],
    pinCode: ['411001'],
    contactPersonName: ['', Validators.required],
    contactMobile: ['', Validators.required],
    expectedTotalGuests: [200, Validators.required],
    discountAmount: [0],
    taxAmount: [0],
    requiredAdvanceAmount: [0],
    initialStatus: [6],
    mealSchedules: this.fb.array([this.createMeal()])
  });

  get mealSchedules(): FormArray {
    return this.form.controls.mealSchedules;
  }

  ngOnInit(): void {
    this.orderService.getCustomerOptions().subscribe((r) => r.data && this.customers.set(r.data));
    this.menuService.getFunctionTypes(true).subscribe((r) => r.data && this.functionTypes.set(r.data));
    this.menuService.getPackages(true).subscribe((r) => r.data && this.packages.set(r.data));
    this.menuService.getFoodItems({ activeOnly: true, pageSize: 100 }).subscribe((r) => r.data && this.foodItems.set(r.data.items));
  }

  createMeal() {
    return this.fb.nonNullable.group({
      mealDate: ['', Validators.required],
      mealType: [4],
      expectedGuests: [200],
      menuPackageId: [<string | null>null],
      ratePerPerson: [400],
      foodTypePreference: [1],
      selectedFoodItemIds: [<string[]>[]]
    });
  }

  addMeal(): void {
    this.mealSchedules.push(this.createMeal());
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.orderService.createManualOrder(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.toast.success(res.message);
        if (res.data) this.router.navigate(['/orders', res.data.id]);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error(err?.error?.message ?? 'Failed to create order.');
      }
    });
  }
}
