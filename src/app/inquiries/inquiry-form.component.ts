import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { InquiryService } from '../core/services/inquiry.service';
import { MenuService } from '../core/services/menu.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import { FoodItemDto, FunctionTypeDto, MenuPackageDto } from '../core/models/catering.models';

@Component({
  selector: 'smc-inquiry-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule
  ],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-1">Submit Catering Inquiry</h2>
      <p class="text-muted small mb-4">Provide function details, multi-day meal schedules, and required catering services.</p>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <h3 class="h6 fw-semibold mb-3 text-uppercase" style="color: var(--smc-primary);">1. Function & Venue Details</h3>
        <div class="row g-3 mb-4">
          <div class="col-md-6">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Function Name</mat-label>
              <input matInput formControlName="functionName" placeholder="e.g. Patil Wedding Ceremony" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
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
              <mat-label>Expected Total Guests</mat-label>
              <input matInput type="number" formControlName="expectedTotalGuests" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Function Start Date</mat-label>
              <input matInput type="date" formControlName="functionStartDate" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Function End Date</mat-label>
              <input matInput type="date" formControlName="functionEndDate" />
            </mat-form-field>
          </div>
          <div class="col-md-6">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Venue Name</mat-label>
              <input matInput formControlName="venueName" />
            </mat-form-field>
          </div>
          <div class="col-md-6">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Venue Address</mat-label>
              <input matInput formControlName="venueAddress" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Village / City</mat-label>
              <input matInput formControlName="villageOrCity" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Taluka</mat-label>
              <input matInput formControlName="taluka" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>District</mat-label>
              <input matInput formControlName="district" />
            </mat-form-field>
          </div>
          <div class="col-md-3">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>PIN Code</mat-label>
              <input matInput formControlName="pinCode" />
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Contact Person Name</mat-label>
              <input matInput formControlName="contactPersonName" />
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Contact Mobile</mat-label>
              <input matInput formControlName="contactMobile" />
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Google Maps Link (Optional)</mat-label>
              <input matInput formControlName="googleMapsLink" />
            </mat-form-field>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-3">
          <h3 class="h6 fw-semibold mb-0 text-uppercase" style="color: var(--smc-primary);">2. Meal Schedules</h3>
          <button mat-stroked-button color="primary" type="button" (click)="addMealSchedule()">
            <mat-icon>add</mat-icon> Add Meal
          </button>
        </div>

        <div formArrayName="mealSchedules" class="mb-4">
          @for (meal of mealSchedules.controls; track $index) {
            <div [formGroupName]="$index" class="border rounded p-3 mb-3 bg-light">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <strong>Meal #{{ $index + 1 }}</strong>
                @if (mealSchedules.length > 1) {
                  <button mat-icon-button color="warn" type="button" (click)="removeMealSchedule($index)">
                    <mat-icon>delete</mat-icon>
                  </button>
                }
              </div>

              <div class="row g-2">
                <div class="col-md-3">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Meal Date</mat-label>
                    <input matInput type="date" formControlName="mealDate" />
                  </mat-form-field>
                </div>
                <div class="col-md-3">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Meal Type</mat-label>
                    <mat-select formControlName="mealType">
                      <mat-option [value]="1">Morning Tea</mat-option>
                      <mat-option [value]="2">Breakfast</mat-option>
                      <mat-option [value]="3">Brunch</mat-option>
                      <mat-option [value]="4">Lunch</mat-option>
                      <mat-option [value]="5">Evening Snacks</mat-option>
                      <mat-option [value]="6">Dinner</mat-option>
                      <mat-option [value]="7">Midnight Snacks</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="col-md-3">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Expected People</mat-label>
                    <input matInput type="number" formControlName="expectedGuests" />
                  </mat-form-field>
                </div>
                <div class="col-md-3">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Food Preference</mat-label>
                    <mat-select formControlName="foodTypePreference">
                      <mat-option [value]="1">Vegetarian</mat-option>
                      <mat-option [value]="2">Non-Vegetarian</mat-option>
                      <mat-option [value]="3">Jain</mat-option>
                      <mat-option [value]="4">Vegan</mat-option>
                      <mat-option [value]="5">Fasting</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="col-md-6">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Menu Package (Optional)</mat-label>
                    <mat-select formControlName="menuPackageId">
                      <mat-option [value]="null">Custom Menu Only</mat-option>
                      @for (pkg of packages(); track pkg.id) {
                        <mat-option [value]="pkg.id">{{ pkg.name }} (₹{{ pkg.pricePerPerson }}/plate)</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="col-md-6">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Individual Food Items</mat-label>
                    <mat-select formControlName="selectedFoodItemIds" multiple>
                      @for (item of foodItems(); track item.id) {
                        <mat-option [value]="item.id">
                          {{ item.name }} @if (item.marathiName) { ({{ item.marathiName }}) }
                        </mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="col-md-6 d-flex gap-3 align-items-center">
                  <mat-checkbox formControlName="requiresJainFood">Jain Food Required</mat-checkbox>
                  <mat-checkbox formControlName="requiresFastingFood">Fasting Food Required</mat-checkbox>
                </div>
                <div class="col-md-6">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Special Food Instructions</mat-label>
                    <input matInput formControlName="specialFoodInstructions" />
                  </mat-form-field>
                </div>
              </div>
            </div>
          }
        </div>

        <h3 class="h6 fw-semibold mb-2 text-uppercase" style="color: var(--smc-primary);">3. Additional Services</h3>
        <div class="row g-2 mb-4">
          @for (svc of serviceOptions; track svc) {
            <div class="col-md-3 col-6">
              <mat-checkbox [checked]="selectedServices().includes(svc)" (change)="toggleService(svc, $event.checked)">
                {{ svc }}
              </mat-checkbox>
            </div>
          }
        </div>

        <div class="d-flex justify-content-end">
          <button mat-flat-button class="smc-btn-primary px-4 py-2" type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Submitting...' : 'Submit Inquiry' }}
          </button>
        </div>
      </form>
    </div>
  `
})
export class InquiryFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly inquiryService = inject(InquiryService);
  private readonly menuService = inject(MenuService);
  private readonly toast = inject(NotificationToastService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly functionTypes = signal<FunctionTypeDto[]>([]);
  readonly packages = signal<MenuPackageDto[]>([]);
  readonly foodItems = signal<FoodItemDto[]>([]);
  readonly selectedServices = signal<string[]>([]);

  readonly serviceOptions = [
    'Catering staff',
    'Serving staff',
    'Cooking staff',
    'Crockery',
    'Utensils',
    'Water arrangement',
    'Tea & coffee counters',
    'Live food counters',
    'Sweet counters',
    'Disposable plates & glasses',
    'Decoration requirements',
    'Transportation'
  ];

  readonly form = this.fb.nonNullable.group({
    functionName: ['', Validators.required],
    functionTypeId: ['', Validators.required],
    functionStartDate: ['', Validators.required],
    functionEndDate: ['', Validators.required],
    venueName: ['', Validators.required],
    venueAddress: ['', Validators.required],
    villageOrCity: ['', Validators.required],
    taluka: ['', Validators.required],
    district: ['', Validators.required],
    state: ['Maharashtra', Validators.required],
    pinCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    googleMapsLink: [''],
    contactPersonName: ['', Validators.required],
    contactMobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    expectedTotalGuests: [200, [Validators.required, Validators.min(1)]],
    mealSchedules: this.fb.array([this.createMealGroup()])
  });

  get mealSchedules(): FormArray {
    return this.form.controls.mealSchedules;
  }

  ngOnInit(): void {
    this.menuService.getFunctionTypes(true).subscribe((r) => r.data && this.functionTypes.set(r.data));
    this.menuService.getPackages(true).subscribe((r) => r.data && this.packages.set(r.data));
    this.menuService.getFoodItems({ activeOnly: true, pageSize: 100 }).subscribe((r) => r.data && this.foodItems.set(r.data.items));
  }

  createMealGroup() {
    return this.fb.nonNullable.group({
      mealDate: ['', Validators.required],
      mealType: [4, Validators.required],
      expectedGuests: [200, [Validators.required, Validators.min(1)]],
      menuPackageId: [<string | null>null],
      foodTypePreference: [1, Validators.required],
      requiresJainFood: [false],
      requiresFastingFood: [false],
      specialFoodInstructions: [''],
      selectedFoodItemIds: [<string[]>[]]
    });
  }

  addMealSchedule(): void {
    this.mealSchedules.push(this.createMealGroup());
  }

  removeMealSchedule(index: number): void {
    this.mealSchedules.removeAt(index);
  }

  toggleService(service: string, checked: boolean): void {
    if (checked) {
      this.selectedServices.update((list) => [...list, service]);
    } else {
      this.selectedServices.update((list) => list.filter((s) => s !== service));
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      additionalServices: this.selectedServices().map((serviceName) => ({ serviceName, details: null }))
    };

    this.inquiryService.createInquiry(payload).subscribe({
      next: (res) => {
        this.toast.success(`Inquiry ${res.data?.inquiryNumber} submitted!`);
        this.router.navigate(['/inquiries']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error(err?.error?.errors?.[0] ?? err?.error?.message ?? 'Failed to submit inquiry.');
      }
    });
  }
}
