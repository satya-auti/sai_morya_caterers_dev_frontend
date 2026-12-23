import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../core/services/auth.service';
import { MenuService } from '../core/services/menu.service';
import { IngredientDto, KiranaService, RecipeDto, UNIT_LABELS } from '../core/services/kirana.service';
import { FoodItemDto } from '../core/models/catering.models';
import { NotificationToastService } from '../core/services/notification-toast.service';

@Component({
  selector: 'smc-recipe-management',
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
      <div class="smc-action-bar mb-3">
        <div>
          <h2 class="smc-brand-heading h4 mb-1">Recipe Management</h2>
          <small class="text-muted">Create multiple recipe variants per dish, edit quantities, or disable unused recipes</small>
        </div>
        @if (isAdmin && editingRecipeId()) {
          <button mat-stroked-button (click)="resetForm()">+ New Recipe Variant</button>
        }
      </div>

      @if (isAdmin) {
        <form [formGroup]="form" (ngSubmit)="saveRecipe()" class="smc-form-section mb-4">
          <h3 class="h6 fw-semibold mb-3">
            {{ editingRecipeId() ? 'Update Recipe' : 'Add Recipe / Variant' }}
          </h3>
          <div class="row g-2 align-items-center mb-2">
            <div class="col-md-4">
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
                <mat-label>Recipe Variant Name</mat-label>
                <input matInput formControlName="recipeName" placeholder="e.g. Standard / Special Ghee" />
              </mat-form-field>
            </div>
            <div class="col-md-2">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Serving Count</mat-label>
                <input matInput type="number" formControlName="standardServingCount" />
              </mat-form-field>
            </div>
            <div class="col-md-3 d-flex gap-3">
              <mat-checkbox formControlName="isDefault">Default</mat-checkbox>
              <mat-checkbox formControlName="isActive">Active</mat-checkbox>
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

          <div class="smc-form-actions">
            <button mat-stroked-button type="button" (click)="addIngredientRow()">+ Add Ingredient</button>
            <button mat-flat-button class="smc-btn-primary" type="submit">
              {{ editingRecipeId() ? 'Update Recipe' : 'Save Recipe' }}
            </button>
          </div>
        </form>
      }

      <div class="row g-3">
        @for (r of recipes(); track r.id) {
          <div class="col-md-6">
            <div class="smc-info-tile" [class.opacity-50]="!r.isActive">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <strong>{{ r.foodItemName }}</strong> — <span style="color: var(--smc-primary);">{{ r.recipeName }}</span>
                  <div class="d-flex gap-1 mt-1">
                    <span class="smc-badge smc-badge-info">Per {{ r.standardServingCount }} people</span>
                    @if (r.isDefault) {
                      <span class="smc-badge smc-badge-success">Default</span>
                    }
                    @if (!r.isActive) {
                      <span class="smc-badge smc-badge-danger">Disabled</span>
                    }
                  </div>
                </div>
                @if (isAdmin) {
                  <div class="smc-btn-group">
                    <button mat-stroked-button (click)="editRecipe(r)">Edit</button>
                    <button mat-stroked-button (click)="toggleStatus(r)">
                      {{ r.isActive ? 'Disable' : 'Enable' }}
                    </button>
                  </div>
                }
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
  readonly editingRecipeId = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    foodItemId: ['', Validators.required],
    recipeName: ['Standard Recipe', Validators.required],
    standardServingCount: [100, [Validators.required, Validators.min(1)]],
    preparationNotes: [''],
    isDefault: [true],
    isActive: [true],
    ingredients: this.fb.array([this.createRow()])
  });

  get ingredientsArray(): FormArray {
    return this.form.controls.ingredients;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.kiranaService.getRecipes(true).subscribe((r) => r.data && this.recipes.set(r.data));
    this.kiranaService.getIngredients(1, 100).subscribe((r) => r.data && this.ingredients.set(r.data.items));
    this.menuService.getFoodItems({ pageSize: 100 }).subscribe((r) => r.data && this.foodItems.set(r.data.items));
  }

  createRow(ing?: { ingredientId: string; requiredQuantity: number; unit: number; wastagePercentage: number; notes?: string }) {
    return this.fb.nonNullable.group({
      ingredientId: [ing?.ingredientId ?? '', Validators.required],
      requiredQuantity: [ing?.requiredQuantity ?? 1, [Validators.required, Validators.min(0.01)]],
      unit: [ing?.unit ?? 1, Validators.required],
      wastagePercentage: [ing?.wastagePercentage ?? 0],
      notes: [ing?.notes ?? '']
    });
  }

  addIngredientRow(): void {
    this.ingredientsArray.push(this.createRow());
  }

  editRecipe(r: RecipeDto): void {
    this.editingRecipeId.set(r.id);
    this.form.patchValue({
      foodItemId: r.foodItemId,
      recipeName: r.recipeName,
      standardServingCount: r.standardServingCount,
      preparationNotes: r.preparationNotes ?? '',
      isDefault: r.isDefault,
      isActive: r.isActive
    });
    this.ingredientsArray.clear();
    r.ingredients.forEach((ri) => this.ingredientsArray.push(this.createRow(ri)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  resetForm(): void {
    this.editingRecipeId.set(null);
    this.form.reset({
      foodItemId: '',
      recipeName: 'Standard Recipe',
      standardServingCount: 100,
      preparationNotes: '',
      isDefault: true,
      isActive: true
    });
    this.ingredientsArray.clear();
    this.ingredientsArray.push(this.createRow());
  }

  saveRecipe(): void {
    if (this.form.invalid) return;
    const payload = {
      recipeId: this.editingRecipeId(),
      ...this.form.getRawValue()
    };
    this.kiranaService.saveRecipe(payload).subscribe({
      next: () => {
        this.toast.success(this.editingRecipeId() ? 'Recipe updated.' : 'Recipe saved.');
        this.resetForm();
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  toggleStatus(r: RecipeDto): void {
    this.kiranaService.setRecipeStatus(r.id, !r.isActive).subscribe({
      next: (res) => {
        this.toast.success(res.message);
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed to update status.')
    });
  }
}
