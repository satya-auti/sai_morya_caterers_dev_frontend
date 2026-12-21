import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/services/auth.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import {
  INGREDIENT_CATEGORY_LABELS,
  IngredientDto,
  KiranaService,
  UNIT_LABELS
} from '../core/services/kirana.service';

@Component({
  selector: 'smc-ingredient-master',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">Ingredient Master</h2>

      @if (lowStockCount() > 0) {
        <div class="alert alert-warning py-2 mb-3">
          <strong>Low-Stock Alert:</strong> {{ lowStockCount() }} ingredient(s) are at or below minimum stock level.
        </div>
      }

      @if (isAdmin) {
        <form [formGroup]="form" (ngSubmit)="create()" class="border rounded p-3 mb-4 bg-light">
          <h3 class="h6 fw-semibold mb-3">Add Ingredient</h3>
          <div class="row g-2">
            <div class="col-md-3">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Ingredient Name</mat-label>
                <input matInput formControlName="name" />
              </mat-form-field>
            </div>
            <div class="col-md-3">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Marathi Name</mat-label>
                <input matInput formControlName="marathiName" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Category</mat-label>
                <mat-select formControlName="category">
                  @for (e of categoryEntries; track e[0]) {
                    <mat-option [value]="+e[0]">{{ e[1] }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Base Unit</mat-label>
                <mat-select formControlName="baseUnit">
                  @for (u of unitEntries; track u[0]) {
                    <mat-option [value]="+u[0]">{{ u[1] }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Rate (₹)</mat-label>
                <input matInput type="number" formControlName="defaultPurchaseRate" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Available Stock</mat-label>
                <input matInput type="number" formControlName="availableStockQuantity" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Min Stock</mat-label>
                <input matInput type="number" formControlName="minimumStockLevel" />
              </mat-form-field>
            </div>
          </div>
          <button mat-flat-button class="smc-btn-primary" type="submit">Add Ingredient</button>
        </form>
      }

      <div class="table-responsive">
        <table mat-table [dataSource]="items()" class="w-100">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Ingredient</th>
            <td mat-cell *matCellDef="let i">{{ i.name }} @if (i.marathiName) { <small class="text-muted">({{ i.marathiName }})</small> }</td>
          </ng-container>
          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef>Category</th>
            <td mat-cell *matCellDef="let i">{{ categoryLabels[i.category] }}</td>
          </ng-container>
          <ng-container matColumnDef="stock">
            <th mat-header-cell *matHeaderCellDef>Available Stock</th>
            <td mat-cell *matCellDef="let i">
              <span [class.text-danger]="i.availableStockQuantity <= i.minimumStockLevel" class="fw-semibold">
                {{ i.availableStockQuantity }} {{ unitLabels[i.baseUnit] }}
              </span>
            </td>
          </ng-container>
          <ng-container matColumnDef="rate">
            <th mat-header-cell *matHeaderCellDef>Default Rate</th>
            <td mat-cell *matCellDef="let i">₹{{ i.defaultPurchaseRate }}/{{ unitLabels[i.baseUnit] }}</td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="['name', 'category', 'stock', 'rate']"></tr>
          <tr mat-row *matRowDef="let row; columns: ['name', 'category', 'stock', 'rate']"></tr>
        </table>
      </div>
    </div>
  `
})
export class IngredientMasterComponent implements OnInit {
  private readonly service = inject(KiranaService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);

  readonly isAdmin = this.authService.hasRole(['Admin']);
  readonly categoryLabels = INGREDIENT_CATEGORY_LABELS;
  readonly unitLabels = UNIT_LABELS;
  readonly categoryEntries = Object.entries(INGREDIENT_CATEGORY_LABELS);
  readonly unitEntries = Object.entries(UNIT_LABELS);
  readonly items = signal<IngredientDto[]>([]);
  readonly lowStockCount = computed(() => this.items().filter((i) => i.availableStockQuantity <= i.minimumStockLevel).length);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    marathiName: [''],
    category: [1, Validators.required],
    baseUnit: [1, Validators.required],
    purchaseUnit: [1, Validators.required],
    unitConversionFactor: [1],
    defaultPurchaseRate: [0, Validators.required],
    defaultSupplierName: [''],
    minimumStockLevel: [5],
    availableStockQuantity: [0],
    isActive: [true]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getIngredients(1, 100).subscribe((res) => res.data && this.items.set(res.data.items));
  }

  create(): void {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    this.service.createIngredient({ ...raw, purchaseUnit: raw.baseUnit }).subscribe({
      next: () => {
        this.toast.success('Ingredient added.');
        this.form.reset({ category: 1, baseUnit: 1, purchaseUnit: 1, unitConversionFactor: 1, defaultPurchaseRate: 0, minimumStockLevel: 5, availableStockQuantity: 0, isActive: true });
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }
}
