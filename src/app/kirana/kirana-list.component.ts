import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../core/services/auth.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import {
  INGREDIENT_CATEGORY_LABELS,
  KIRANA_STATUS_LABELS,
  KiranaListDetailDto,
  KiranaListItemDto,
  KiranaService,
  OrderDishRecipeOptionDto,
  UNIT_LABELS
} from '../core/services/kirana.service';

@Component({
  selector: 'smc-kirana-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatSelectModule],
  template: `
    <div class="smc-card p-4">
      <div class="smc-action-bar mb-3">
        <div>
          <h2 class="smc-brand-heading h4 mb-1">Automatic Kirana List</h2>
          @if (kirana(); as k) {
            <small class="text-muted">
              {{ k.orderNumber }} • {{ k.functionName }} ({{ k.expectedTotalGuests }} guests) • Version {{ k.versionNumber }}
            </small>
          }
        </div>
        <div class="smc-btn-group">
          <button mat-flat-button class="smc-btn-primary" (click)="generate(false)">
            {{ kirana() ? 'Regenerate List' : 'Generate Kirana List' }}
          </button>
          @if (kirana(); as k) {
            @if (isAdmin) {
              <button mat-stroked-button (click)="toggleLock()">
                {{ k.isLocked ? 'Unlock List' : 'Lock List' }}
              </button>
              <button mat-stroked-button (click)="downloadPdf(true)">Internal PDF</button>
              <button mat-stroked-button (click)="downloadExcel(true)">Export Excel</button>
            }
            <button mat-stroked-button (click)="downloadPdf(false)">Purchase PDF</button>
            <button mat-flat-button class="smc-btn-secondary" (click)="downloadCustomerPdf()">Customer Kirana PDF (EN + मराठी)</button>
            <button mat-stroked-button (click)="shareCustomerWhatsApp()">Share WhatsApp</button>
          }
        </div>
      </div>

      @if (dishOptions().length > 0) {
        <div class="smc-form-section mb-3">
          <div class="fw-semibold small mb-2" style="color: var(--smc-primary);">
            Select Recipe Variant per Dish (for Kirana Calculation)
          </div>
          <div class="row g-2">
            @for (dish of dishOptions(); track dish.foodItemId) {
              @if (dish.variants.length > 0) {
                <div class="col-md-4">
                  <label class="form-label small fw-medium mb-1">
                    {{ dish.foodItemName }} @if (dish.marathiName) { ({{ dish.marathiName }}) }
                  </label>
                  <select
                    class="form-select form-select-sm"
                    [ngModel]="selectedRecipes()[dish.foodItemId]"
                    (ngModelChange)="selectRecipe(dish.foodItemId, $event)">
                    @for (v of dish.variants; track v.recipeId) {
                      <option [ngValue]="v.recipeId">{{ v.recipeName }} {{ v.isDefault ? '(Default)' : '' }}</option>
                    }
                  </select>
                </div>
              }
            }
          </div>
        </div>
      }

      @if (!kirana()) {
        <div class="alert alert-info mb-0">
          No Kirana list generated for this order yet. Click <strong>Generate Kirana List</strong> to calculate raw material requirements from the order's menu and guest counts.
        </div>
      } @else {
        @if (kirana()!.isLocked) {
          <div class="alert alert-warning py-2">This Kirana list is locked.</div>
        }

        <div class="row g-2 mb-3">
          <div class="col-md-5">
            <input
              type="text"
              class="form-control smc-search-field"
              placeholder="Search item (English or Marathi)..."
              aria-label="Search ingredients by English or Marathi name"
              [ngModel]="searchText()"
              (ngModelChange)="searchText.set($event)" />
          </div>
          <div class="col-md-3">
            <select class="form-select" aria-label="Filter ingredients by category" [ngModel]="categoryFilter()" (ngModelChange)="categoryFilter.set($event)">
              <option [ngValue]="null">All Categories ({{ kirana()!.items.length }} items)</option>
              @for (c of categoryEntries; track c[0]) {
                <option [ngValue]="+c[0]">{{ c[1] }}</option>
              }
            </select>
          </div>
        </div>

        <div class="table-responsive" style="max-height: 62vh; overflow-y: auto;">
          <table class="table table-bordered table-sm align-middle">
            <thead class="table-light">
              <tr>
                <th>Category</th>
                <th>Ingredient</th>
                <th class="text-end">Calculated</th>
                <th class="text-end">Additional</th>
                <th class="text-end">Final Req</th>
                <th class="text-end">Stock</th>
                <th class="text-end">To Purchase</th>
                <th>Unit</th>
                @if (isAdmin) {
                  <th class="text-end">Est. Rate (₹)</th>
                  <th class="text-end">Est. Total (₹)</th>
                }
                <th>Status</th>
                <th>Save</th>
              </tr>
            </thead>
            <tbody>
              @for (item of filteredItems(); track item.id) {
                <tr>
                  <td>{{ categoryLabels[item.category] }}</td>
                  <td>
                    {{ item.ingredientName }}
                    @if (item.marathiName) { <small class="text-muted d-block">{{ item.marathiName }}</small> }
                  </td>
                  <td class="text-end">{{ item.calculatedQuantity | number: '1.2-3' }}</td>
                  <td class="text-end" style="width: 90px;">
                    <input type="number" class="form-control form-control-sm text-end" [attr.aria-label]="'Additional quantity for ' + item.ingredientName" [(ngModel)]="item.additionalQuantity" [disabled]="kirana()!.isLocked" />
                  </td>
                  <td class="text-end fw-semibold">{{ item.finalRequiredQuantity | number: '1.2-3' }}</td>
                  <td class="text-end">{{ item.availableStock | number: '1.2-3' }}</td>
                  <td class="text-end fw-bold text-danger">{{ item.purchaseQuantity | number: '1.2-3' }}</td>
                  <td>{{ unitLabels[item.unit] }}</td>
                  @if (isAdmin) {
                    <td class="text-end" style="width: 100px;">
                      <input type="number" class="form-control form-control-sm text-end" [attr.aria-label]="'Estimated unit rate for ' + item.ingredientName" [(ngModel)]="item.estimatedUnitRate" [disabled]="kirana()!.isLocked" />
                    </td>
                    <td class="text-end">₹{{ item.estimatedTotalAmount | number: '1.2-2' }}</td>
                  }
                  <td style="width: 150px;">
                    <select class="form-select form-select-sm" [attr.aria-label]="'Purchase status for ' + item.ingredientName" [(ngModel)]="item.purchaseStatus" [disabled]="kirana()!.isLocked">
                      @for (s of statusEntries; track s[0]) {
                        <option [ngValue]="+s[0]">{{ s[1] }}</option>
                      }
                    </select>
                  </td>
                  <td>
                    <button mat-stroked-button color="primary" (click)="saveItem(item)" [disabled]="kirana()!.isLocked" [attr.aria-label]="'Save ' + item.ingredientName">Save</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (isAdmin) {
          <div class="text-end mt-3">
            <span class="fs-5 fw-bold" style="color: var(--smc-primary);">
              Total Estimated Kirana Cost: ₹{{ kirana()!.totalEstimatedCost | number: '1.2-2' }}
            </span>
          </div>
        }
      }
    </div>
  `
})
export class KiranaListComponent implements OnInit {
  readonly orderId = input.required<string>();
  private readonly service = inject(KiranaService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(NotificationToastService);

  readonly isAdmin = this.authService.hasRole(['Admin']);
  readonly categoryLabels = INGREDIENT_CATEGORY_LABELS;
  readonly categoryEntries = Object.entries(INGREDIENT_CATEGORY_LABELS);
  readonly unitLabels = UNIT_LABELS;
  readonly statusEntries = Object.entries(KIRANA_STATUS_LABELS);
  readonly kirana = signal<KiranaListDetailDto | null>(null);
  readonly dishOptions = signal<OrderDishRecipeOptionDto[]>([]);
  readonly selectedRecipes = signal<Record<string, string>>({});
  readonly searchText = signal('');
  readonly categoryFilter = signal<number | null>(null);

  readonly filteredItems = computed(() => {
    const k = this.kirana();
    if (!k) return [];
    const term = this.searchText().trim().toLowerCase();
    const cat = this.categoryFilter();
    return k.items.filter((i) => {
      const matchesCat = cat === null || i.category === cat;
      const matchesTerm =
        !term ||
        i.ingredientName.toLowerCase().includes(term) ||
        (i.marathiName?.toLowerCase().includes(term) ?? false);
      return matchesCat && matchesTerm;
    });
  });

  ngOnInit(): void {
    this.service.getKiranaByOrder(this.orderId()).subscribe((res) => this.kirana.set(res.data));
    this.service.getOrderRecipeOptions(this.orderId()).subscribe((res) => {
      if (res.data) {
        this.dishOptions.set(res.data);
        const defaults: Record<string, string> = {};
        for (const d of res.data) {
          const def = d.variants.find((v) => v.isDefault) ?? d.variants[0];
          if (def) defaults[d.foodItemId] = def.recipeId;
        }
        this.selectedRecipes.set(defaults);
      }
    });
  }

  selectRecipe(foodItemId: string, recipeId: string): void {
    this.selectedRecipes.update((curr) => ({ ...curr, [foodItemId]: recipeId }));
  }

  generate(forceOverwrite: boolean): void {
    this.service.generateKirana(this.orderId(), forceOverwrite, this.selectedRecipes()).subscribe({
      next: (res) => {
        this.kirana.set(res.data);
        this.toast.success(res.message);
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Generation failed.';
        if (!forceOverwrite && msg.includes('manually modified')) {
          if (confirm(`${msg} Proceed with overwrite?`)) {
            this.generate(true);
          }
          return;
        }
        this.toast.error(msg);
      }
    });
  }

  saveItem(item: KiranaListItemDto): void {
    const k = this.kirana();
    if (!k) return;
    this.service
      .updateKiranaItem(k.id, item.id, {
        additionalQuantity: item.additionalQuantity,
        estimatedUnitRate: item.estimatedUnitRate,
        actualUnitRate: item.estimatedUnitRate,
        purchaseStatus: item.purchaseStatus,
        supplierName: item.supplierName,
        remarks: item.remarks
      })
      .subscribe({
        next: (res) => {
          this.kirana.set(res.data);
          this.toast.success('Item updated.');
        },
        error: (err) => this.toast.error(err?.error?.message ?? 'Update failed.')
      });
  }

  toggleLock(): void {
    const k = this.kirana();
    if (!k) return;
    this.service.setLock(k.id, !k.isLocked).subscribe({
      next: (res) => {
        this.kirana.set(res.data);
        this.toast.success(res.message);
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed.')
    });
  }

  downloadPdf(includeFinancials: boolean): void {
    this.service.downloadPdf(this.orderId(), includeFinancials).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.kirana()?.orderNumber ?? 'kirana'}-${includeFinancials ? 'Internal' : 'Purchase'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  downloadExcel(includeFinancials: boolean): void {
    this.service.downloadExcel(this.orderId(), includeFinancials).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.kirana()?.orderNumber ?? 'kirana'}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  downloadCustomerPdf(): void {
    this.service.downloadCustomerPdf(this.orderId()).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.kirana()?.orderNumber ?? 'kirana'}-Customer-Kirana.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  shareCustomerWhatsApp(): void {
    this.service.getCustomerShareData(this.orderId()).subscribe({
      next: (res) => {
        const d = res.data;
        if (!d) return;
        const itemLines = d.items
          .map((i, idx) => `${idx + 1}. ${i.ingredientName}${i.marathiName ? ' (' + i.marathiName + ')' : ''} - ${i.quantity} ${this.unitLabels[i.unit]}`)
          .join('\n');
        const menuLines = d.mealMenus
          .map((m) => `• ${m.mealDate} (${m.expectedGuests} Guests): ${m.menuItems.join(', ')}`)
          .join('\n');
        const msg =
          `*${d.catererName}* (${d.catererMobile})\n` +
          `Customer Kirana List - *${d.functionName}*\n` +
          `Customer: ${d.customerName} (${d.customerMobile})\n` +
          `Date: ${d.functionStartDate} | Guests: ${d.expectedTotalGuests}\n` +
          `Address: ${d.eventAddress}\n\n` +
          `*Menu:*\n${menuLines}\n\n` +
          `*Kirana Items:*\n${itemLines}`;

        const clean = d.customerMobile.replace(/\D/g, '');
        const phone = clean.length === 10 ? `91${clean}` : clean;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      },
      error: (err) => this.toast.error(err?.error?.message ?? 'Unable to load share data.')
    });
  }
}
