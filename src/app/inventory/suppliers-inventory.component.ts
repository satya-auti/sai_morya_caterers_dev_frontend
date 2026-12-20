import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/services/auth.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import { InventoryTransactionDto, OperationsService, SupplierDto } from '../core/services/operations.service';
import { IngredientDto, KiranaService, UNIT_LABELS } from '../core/services/kirana.service';

@Component({
  selector: 'smc-suppliers-inventory',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTabsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">Suppliers & Inventory</h2>

      <mat-tab-group>
        <mat-tab label="Inventory Stock Movements">
          <div class="pt-3">
            <form [formGroup]="invForm" (ngSubmit)="recordInventory()" class="border rounded p-3 mb-3 bg-light">
              <div class="row g-2">
                <div class="col-md-3">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Ingredient</mat-label>
                    <mat-select formControlName="ingredientId">
                      @for (ing of ingredients(); track ing.id) {
                        <mat-option [value]="ing.id">{{ ing.name }} (Avail: {{ ing.availableStockQuantity }})</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="col-md-3">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Transaction Type</mat-label>
                    <mat-select formControlName="transactionType">
                      <mat-option [value]="1">Stock Received</mat-option>
                      <mat-option [value]="2">Stock Consumed</mat-option>
                      <mat-option [value]="3">Stock Returned</mat-option>
                      <mat-option [value]="4">Stock Adjustment</mat-option>
                      <mat-option [value]="5">Wastage</mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="col-md-2">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Quantity</mat-label>
                    <input matInput type="number" formControlName="quantity" />
                  </mat-form-field>
                </div>
                <div class="col-md-2">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Unit Cost (₹)</mat-label>
                    <input matInput type="number" formControlName="unitCost" />
                  </mat-form-field>
                </div>
                <div class="col-md-2">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Remarks</mat-label>
                    <input matInput formControlName="remarks" />
                  </mat-form-field>
                </div>
              </div>
              <button mat-flat-button class="smc-btn-primary" type="submit">Record Movement</button>
            </form>

            <table class="table table-bordered table-sm">
              <thead class="table-light">
                <tr>
                  <th>Date</th>
                  <th>Ingredient</th>
                  <th>Type</th>
                  <th class="text-end">Qty</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                @for (t of transactions(); track t.id) {
                  <tr>
                    <td>{{ t.transactionAtUtc | date: 'short' }}</td>
                    <td>{{ t.ingredientName }}</td>
                    <td>{{ txLabels[t.transactionType] }}</td>
                    <td class="text-end">{{ t.quantity }} {{ unitLabels[t.unit] }}</td>
                    <td>{{ t.remarks || '-' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </mat-tab>

        <mat-tab label="Suppliers">
          <div class="pt-3">
            @if (isAdmin) {
              <form [formGroup]="supForm" (ngSubmit)="createSupplier()" class="border rounded p-3 mb-3 bg-light">
                <div class="row g-2">
                  <div class="col-md-3">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Supplier Name</mat-label>
                      <input matInput formControlName="name" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-3">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Mobile</mat-label>
                      <input matInput formControlName="mobile" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-3">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>Categories</mat-label>
                      <input matInput formControlName="suppliedCategories" />
                    </mat-form-field>
                  </div>
                  <div class="col-md-3">
                    <mat-form-field appearance="outline" class="w-100">
                      <mat-label>GST Number</mat-label>
                      <input matInput formControlName="gstNumber" />
                    </mat-form-field>
                  </div>
                </div>
                <button mat-flat-button class="smc-btn-primary" type="submit">Add Supplier</button>
              </form>
            }

            <table class="table table-bordered table-sm">
              <thead class="table-light">
                <tr>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Categories</th>
                  <th>GST</th>
                </tr>
              </thead>
              <tbody>
                @for (s of suppliers(); track s.id) {
                  <tr>
                    <td>{{ s.name }}</td>
                    <td>{{ s.mobile }}</td>
                    <td>{{ s.suppliedCategories || '-' }}</td>
                    <td>{{ s.gstNumber || '-' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `
})
export class SuppliersInventoryComponent implements OnInit {
  private readonly ops = inject(OperationsService);
  private readonly kiranaService = inject(KiranaService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);

  readonly isAdmin = this.authService.hasRole(['Admin']);
  readonly unitLabels = UNIT_LABELS;
  readonly txLabels: Record<number, string> = {
    1: 'Stock Received',
    2: 'Stock Consumed',
    3: 'Stock Returned',
    4: 'Adjustment',
    5: 'Wastage'
  };

  readonly suppliers = signal<SupplierDto[]>([]);
  readonly transactions = signal<InventoryTransactionDto[]>([]);
  readonly ingredients = signal<IngredientDto[]>([]);

  readonly invForm = this.fb.nonNullable.group({
    ingredientId: ['', Validators.required],
    transactionType: [1, Validators.required],
    quantity: [10, [Validators.required, Validators.min(0.01)]],
    unit: [1],
    unitCost: [0],
    remarks: ['']
  });

  readonly supForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    mobile: ['', Validators.required],
    suppliedCategories: [''],
    gstNumber: [''],
    isActive: [true]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.ops.getSuppliers().subscribe((r) => r.data && this.suppliers.set(r.data));
    this.ops.getInventory().subscribe((r) => r.data && this.transactions.set(r.data));
    this.kiranaService.getIngredients(1, 100).subscribe((r) => r.data && this.ingredients.set(r.data.items));
  }

  recordInventory(): void {
    if (this.invForm.invalid) return;
    this.ops.recordInventory(this.invForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Inventory updated.');
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  createSupplier(): void {
    if (this.supForm.invalid) return;
    this.ops.createSupplier(this.supForm.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Supplier added.');
        this.supForm.reset({ isActive: true });
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }
}
