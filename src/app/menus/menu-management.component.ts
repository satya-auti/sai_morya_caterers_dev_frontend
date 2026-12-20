import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { AuthService } from '../core/services/auth.service';
import { MenuService } from '../core/services/menu.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import {
  FOOD_TYPE_LABELS,
  FoodItemDto,
  FunctionTypeDto,
  MenuCategoryDto,
  MenuPackageDto
} from '../core/models/catering.models';

@Component({
  selector: 'smc-menu-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule
  ],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">
        {{ isAdmin ? 'Menu & Function Type Management' : 'Menu Catalog & Packages' }}
      </h2>

      <mat-tab-group>
        <mat-tab label="Menu Packages">
          <div class="pt-3">
            @if (isAdmin) {
              <form [formGroup]="packageForm" (ngSubmit)="createPackage()" class="border rounded p-3 mb-4 bg-light">
                <h3 class="h6 fw-semibold mb-3">Add Menu Package</h3>
                <div class="row g-2">
                  <div class="col-md-4">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Package Name</mat-label>
                      <input matInput formControlName="name" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-4">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Package Category</mat-label>
                      <input matInput formControlName="packageCategory" placeholder="e.g. Wedding, Traditional" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-2">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Rate / Person (₹)</mat-label>
                      <input matInput type="number" formControlName="pricePerPerson" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-2">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Min Guests</mat-label>
                      <input matInput type="number" formControlName="minGuestCount" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-6">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Included Food Items</mat-label>
                      <mat-select formControlName="foodItemIds" multiple>
                        @for (item of foodItems(); track item.id) {
                          <mat-option [value]="item.id">
                            {{ item.name }} @if (item.marathiName) { ({{ item.marathiName }}) }
                          </mat-option>
                        }
                      </mat-select>
                    </mat-form-field>
                  </div>
                  <div class="col-md-6">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Description</mat-label>
                      <input matInput formControlName="description" />
                    </mat-form-field>
                  </div>
                </div>
                <button mat-flat-button class="smc-btn-primary" type="submit">Save Package</button>
              </form>
            }

            <div class="row g-3">
              @for (pkg of packages(); track pkg.id) {
                <div class="col-md-6">
                  <div class="smc-card p-3 h-100">
                    <div class="d-flex justify-content-between align-items-start">
                      <div>
                        <h3 class="h5 mb-1" style="color: var(--smc-primary);">{{ pkg.name }}</h3>
                        <small class="text-muted">{{ pkg.packageCategory }} • Min {{ pkg.minGuestCount }} guests</small>
                      </div>
                      <span class="badge fs-6" style="background: var(--smc-secondary);">₹{{ pkg.pricePerPerson }}/plate</span>
                    </div>
                    <p class="small text-muted mt-2 mb-2">{{ pkg.description }}</p>
                    <div class="d-flex flex-wrap gap-1">
                      @for (item of pkg.items; track item.foodItemId) {
                        <span class="badge bg-light text-dark border">{{ item.name }}</span>
                      }
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        </mat-tab>

        <mat-tab label="Food Items">
          <div class="pt-3">
            @if (isAdmin) {
              <form [formGroup]="foodItemForm" (ngSubmit)="createFoodItem()" class="border rounded p-3 mb-4 bg-light">
                <h3 class="h6 fw-semibold mb-3">Add Food Item</h3>
                <div class="row g-2">
                  <div class="col-md-3">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Food Item Name</mat-label>
                      <input matInput formControlName="name" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-3">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Marathi Name</mat-label>
                      <input matInput formControlName="marathiName" placeholder="e.g. पुरण पोळी" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-3">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Category</mat-label>
                      <mat-select formControlName="menuCategoryId">
                        @for (cat of categories(); track cat.id) {
                          <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
                        }
                      </mat-select>
                    </mat-form-field>
                  </div>
                  <div class="col-md-3">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Food Type</mat-label>
                      <mat-select formControlName="foodType">
                        <mat-option [value]="1">Vegetarian</mat-option>
                        <mat-option [value]="2">Non-Vegetarian</mat-option>
                        <mat-option [value]="3">Jain</mat-option>
                        <mat-option [value]="4">Vegan</mat-option>
                        <mat-option [value]="5">Fasting</mat-option>
                      </mat-select>
                    </mat-form-field>
                  </div>
                </div>
                <button mat-flat-button class="smc-btn-primary" type="submit">Add Food Item</button>
              </form>
            }

            <div class="table-responsive">
              <table mat-table [dataSource]="foodItems()" class="w-100">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Dish Name</th>
                  <td mat-cell *matCellDef="let f">{{ f.name }}</td>
                </ng-container>
                <ng-container matColumnDef="marathiName">
                  <th mat-header-cell *matHeaderCellDef>Marathi Name</th>
                  <td mat-cell *matCellDef="let f">{{ f.marathiName || '-' }}</td>
                </ng-container>
                <ng-container matColumnDef="category">
                  <th mat-header-cell *matHeaderCellDef>Category</th>
                  <td mat-cell *matCellDef="let f">{{ f.menuCategoryName }}</td>
                </ng-container>
                <ng-container matColumnDef="foodType">
                  <th mat-header-cell *matHeaderCellDef>Type</th>
                  <td mat-cell *matCellDef="let f">{{ foodTypeLabels[f.foodType] }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="['name', 'marathiName', 'category', 'foodType']"></tr>
                <tr mat-row *matRowDef="let row; columns: ['name', 'marathiName', 'category', 'foodType']"></tr>
              </table>
            </div>
          </div>
        </mat-tab>

        @if (isAdmin) {
          <mat-tab label="Categories & Function Types">
            <div class="row g-4 pt-3">
              <div class="col-md-6">
                <form [formGroup]="categoryForm" (ngSubmit)="createCategory()" class="border rounded p-3 mb-3 bg-light">
                  <h3 class="h6 fw-semibold">Add Menu Category</h3>
                  <div class="d-flex gap-2 align-items-center">
                    <mat-form-field appearance="outline" class="flex-grow-1">
                      <mat-label>Category Name</mat-label>
                      <input matInput formControlName="name" />
                    </mat-form-field>
                    <button mat-flat-button class="smc-btn-primary" type="submit">Add</button>
                  </div>
                </form>
                <ul class="list-group">
                  @for (cat of categories(); track cat.id) {
                    <li class="list-group-item d-flex justify-content-between">
                      <span>{{ cat.name }}</span>
                      <span class="badge bg-success">Active</span>
                    </li>
                  }
                </ul>
              </div>

              <div class="col-md-6">
                <form [formGroup]="functionTypeForm" (ngSubmit)="createFunctionType()" class="border rounded p-3 mb-3 bg-light">
                  <h3 class="h6 fw-semibold">Add Function Type</h3>
                  <div class="d-flex gap-2 align-items-center">
                    <mat-form-field appearance="outline" class="flex-grow-1">
                      <mat-label>Function Type Name</mat-label>
                      <input matInput formControlName="name" />
                    </mat-form-field>
                    <button mat-flat-button class="smc-btn-primary" type="submit">Add</button>
                  </div>
                </form>
                <ul class="list-group">
                  @for (ft of functionTypes(); track ft.id) {
                    <li class="list-group-item d-flex justify-content-between">
                      <span>{{ ft.name }}</span>
                      <span class="badge bg-success">Active</span>
                    </li>
                  }
                </ul>
              </div>
            </div>
          </mat-tab>
        }
      </mat-tab-group>
    </div>
  `
})
export class MenuManagementComponent implements OnInit {
  private readonly menuService = inject(MenuService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);

  readonly isAdmin = this.authService.hasRole(['Admin']);
  readonly foodTypeLabels = FOOD_TYPE_LABELS;

  readonly categories = signal<MenuCategoryDto[]>([]);
  readonly foodItems = signal<FoodItemDto[]>([]);
  readonly packages = signal<MenuPackageDto[]>([]);
  readonly functionTypes = signal<FunctionTypeDto[]>([]);

  readonly categoryForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: [''],
    displayOrder: [1],
    isActive: [true]
  });

  readonly functionTypeForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: [''],
    displayOrder: [1],
    isActive: [true]
  });

  readonly foodItemForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    marathiName: [''],
    menuCategoryId: ['', Validators.required],
    foodType: [1, Validators.required],
    suitableMealTypes: ['Lunch,Dinner'],
    isActive: [true]
  });

  readonly packageForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    packageCategory: ['', Validators.required],
    pricePerPerson: [400, [Validators.required, Validators.min(1)]],
    minGuestCount: [50, [Validators.required, Validators.min(1)]],
    additionalCharges: [0],
    description: [''],
    foodItemIds: [<string[]>[]],
    isActive: [true]
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.menuService.getCategories().subscribe((r) => r.data && this.categories.set(r.data));
    this.menuService.getFoodItems({ pageSize: 100 }).subscribe((r) => r.data && this.foodItems.set(r.data.items));
    this.menuService.getPackages().subscribe((r) => r.data && this.packages.set(r.data));
    this.menuService.getFunctionTypes().subscribe((r) => r.data && this.functionTypes.set(r.data));
  }

  createCategory(): void {
    if (this.categoryForm.invalid) return;
    this.menuService.createCategory(this.categoryForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Category added.');
        this.categoryForm.reset({ displayOrder: 1, isActive: true });
        this.loadAll();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  createFunctionType(): void {
    if (this.functionTypeForm.invalid) return;
    this.menuService.createFunctionType(this.functionTypeForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Function type added.');
        this.functionTypeForm.reset({ displayOrder: 1, isActive: true });
        this.loadAll();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  createFoodItem(): void {
    if (this.foodItemForm.invalid) return;
    this.menuService.createFoodItem(this.foodItemForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Food item added.');
        this.foodItemForm.reset({ foodType: 1, suitableMealTypes: 'Lunch,Dinner', isActive: true });
        this.loadAll();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  createPackage(): void {
    if (this.packageForm.invalid) return;
    this.menuService.createPackage(this.packageForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Menu package created.');
        this.packageForm.reset({ pricePerPerson: 400, minGuestCount: 50, additionalCharges: 0, foodItemIds: [], isActive: true });
        this.loadAll();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }
}
