import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../core/services/auth.service';
import { MenuService } from '../core/services/menu.service';
import { IngredientDto, KiranaService, RecipeDto, UNIT_LABELS } from '../core/services/kirana.service';
import { FoodItemDto } from '../core/models/catering.models';
import { NotificationToastService } from '../core/services/notification-toast.service';

@Component({
  selector: 'smc-recipe-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">Recipe Management</h2>

      @if (isAdmin) {
        <form [formGroup]="form" (ngSubmit)="saveRecipe()" class="border rounded p-3 mb-4 bg-light">
          <h3 class="h6 fw-semibold mb-3">Configure Food Item Recipe</h3>
          <div class="row g-2 mb-2">
            <div class="col-md-5">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Food Item</mat-label>
                <mat-select formControlName="foodItemId">
                  @for (f of foodItems(); track f.id) {
                    <mat-option [value]="f.id">{{ f.name }} @if (f.marathiName) { ({{ f.marathiName }}) }</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
            <div class="col-md-3">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Standard Serving Count</mat-label>
                <input matInput type="number" formControlName="standardServingCount" />
              </mat-form-field>
            </div>
          </div>

          <div formArrayName="ingredients">
            @for (row of ingredientsArray.controls; track $index) {
              <div [formGroupName]="$index" class="row g-2 align-items-center mb-1">
                <div class="col-md-4">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Ingredient</mat-label>
                    <mat-select formControlName="ingredientId">
                      @for (ing of ingredients(); track ing.id) {
                        <mat-option [value]="ing.id">{{ ing.name }}</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="col-md-2">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Qty</mat-label>
                    <input matInput type="number" formControlName="requiredQuantity" />
                  </mat-form-field>
                </div>
                <div class="col-md-2">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Unit</mat-label>
                    <mat-select formControlName="unit">
                      @for (u of unitEntries; track u[0]) {
                        <mat-option [value]="+u[0]">{{ u[1] }}</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="col-md-2">
                  <mat-form-field appearance="outline" class="w-100">
                    <mat-label>Wastage %</mat-label>
                    <input matInput type="number" formControlName="wastagePercentage" />
                  </mat-form-field>
                </div>
                <div class="col-md-2">
                  @if (ingredientsArray.length > 1) {
                    <button mat-icon-button color="warn" type="button" (click)="ingredientsArray.removeAt($index)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  }
                </div>
              </div>
            }
          </div>

          <div class="d-flex gap-2 mt-2">
            <button mat-stroked-button type="button" (click)="addIngredientRow()">+ Add Ingredient</button>
            <button mat-flat-button class="smc-btn-primary" type="submit">Save Recipe</button>
          </div>
        </form>
      }

      <div class="row g-3">
        @for (r of recipes(); track r.id) {
          <div class="col-md-6">
            <div class="border rounded p-3 h-100">
              <div class="d-flex justify-content-between mb-2">
                <strong>{{ r.foodItemName }}</strong>
                <span class="badge bg-secondary">Per {{ r.standardServingCount }} people</span>
              </div>
              <ul class="list-unstyled small mb-0">
                @for (ri of r.ingredients; track ri.id) {
                  <li>• {{ ri.ingredientName }}: <strong>{{ ri.requiredQuantity }} {{ unitLabels[ri.unit] }}</strong> @if (ri.wastagePercentage > 0) { (+{{ ri.wastagePercentage }}% wastage) }</li>
                }
              </ul>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class RecipeManagementComponent implements OnInit {
  private readonly kiranaService = inject(KiranaService);
  private readonly menuService = inject(MenuService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(NotificationToastService);

  readonly isAdmin = this.authService.hasRole(['Admin']);
  readonly unitLabels = UNIT_LABELS;
  readonly unitEntries = Object.entries(UNIT_LABELS);

  readonly recipes = signal<RecipeDto[]>([]);
  readonly ingredients = signal<IngredientDto[]>([]);
  readonly foodItems = signal<FoodItemDto[]>([]);

  readonly form = this.fb.nonNullable.group({
    foodItemId: ['', Validators.required],
    standardServingCount: [100, [Validators.required, Validators.min(1)]],
    preparationNotes: [''],
    ingredients: this.fb.array([this.createRow()])
  });

  get ingredientsArray(): FormArray {
    return this.form.controls.ingredients;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.kiranaService.getRecipes().subscribe((r) => r.data && this.recipes.set(r.data));
    this.kiranaService.getIngredients(1, 100).subscribe((r) => r.data && this.ingredients.set(r.data.items));
    this.menuService.getFoodItems({ pageSize: 100 }).subscribe((r) => r.data && this.foodItems.set(r.data.items));
  }

  createRow() {
    return this.fb.nonNullable.group({
      ingredientId: ['', Validators.required],
      requiredQuantity: [1, [Validators.required, Validators.min(0.01)]],
      unit: [1, Validators.required],
      wastagePercentage: [0],
      notes: ['']
    });
  }

  addIngredientRow(): void {
    this.ingredientsArray.push(this.createRow());
  }

  saveRecipe(): void {
    if (this.form.invalid) return;
    this.kiranaService.saveRecipe(this.form.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Recipe saved.');
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }
}
