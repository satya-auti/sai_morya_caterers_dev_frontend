import { Component, OnInit, inject, input, signal } from '@angular/core';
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
  UNIT_LABELS
} from '../core/services/kirana.service';

@Component({
  selector: 'smc-kirana-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatSelectModule],
  template: `
    <div class="smc-card p-4">
      <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
        <div>
          <h2 class="smc-brand-heading h4 mb-1">Automatic Kirana List</h2>
          @if (kirana(); as k) {
            <small class="text-muted">
              {{ k.orderNumber }} • {{ k.functionName }} ({{ k.expectedTotalGuests }} guests) • Version {{ k.versionNumber }}
            </small>
          }
        </div>
        <div class="d-flex gap-2 flex-wrap">
          <button mat-flat-button class="smc-btn-primary" (click)="generate(false)">
            {{ kirana() ? 'Regenerate List' : 'Generate Kirana List' }}
          </button>
          @if (kirana(); as k) {
            @if (isAdmin) {
              <button mat-stroked-button (click)="toggleLock()">
                {{ k.isLocked ? 'Unlock List' : 'Lock List' }}
              </button>
              <button mat-stroked-button color="primary" (click)="downloadPdf(true)">Internal PDF</button>
              <button mat-stroked-button color="primary" (click)="downloadExcel(true)">Export Excel</button>
            }
            <button mat-stroked-button color="accent" (click)="downloadPdf(false)">Purchase PDF</button>
          }
        </div>
      </div>

      @if (!kirana()) {
        <div class="alert alert-info mb-0">
          No Kirana list generated for this order yet. Click <strong>Generate Kirana List</strong> to calculate raw material requirements from the order's menu and guest counts.
        </div>
      } @else {
        @if (kirana()!.isLocked) {
          <div class="alert alert-warning py-2">This Kirana list is locked.</div>
        }

        <div class="table-responsive">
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
              @for (item of kirana()!.items; track item.id) {
                <tr>
                  <td>{{ categoryLabels[item.category] }}</td>
                  <td>
                    {{ item.ingredientName }}
                    @if (item.marathiName) { <small class="text-muted d-block">{{ item.marathiName }}</small> }
                  </td>
                  <td class="text-end">{{ item.calculatedQuantity | number: '1.2-3' }}</td>
                  <td class="text-end" style="width: 90px;">
                    <input type="number" class="form-control form-control-sm text-end" [(ngModel)]="item.additionalQuantity" [disabled]="kirana()!.isLocked" />
                  </td>
                  <td class="text-end fw-semibold">{{ item.finalRequiredQuantity | number: '1.2-3' }}</td>
                  <td class="text-end">{{ item.availableStock | number: '1.2-3' }}</td>
                  <td class="text-end fw-bold text-danger">{{ item.purchaseQuantity | number: '1.2-3' }}</td>
                  <td>{{ unitLabels[item.unit] }}</td>
                  @if (isAdmin) {
                    <td class="text-end" style="width: 100px;">
                      <input type="number" class="form-control form-control-sm text-end" [(ngModel)]="item.estimatedUnitRate" [disabled]="kirana()!.isLocked" />
                    </td>
                    <td class="text-end">₹{{ item.estimatedTotalAmount | number: '1.2-2' }}</td>
                  }
                  <td style="width: 150px;">
                    <select class="form-select form-select-sm" [(ngModel)]="item.purchaseStatus" [disabled]="kirana()!.isLocked">
                      @for (s of statusEntries; track s[0]) {
                        <option [ngValue]="+s[0]">{{ s[1] }}</option>
                      }
                    </select>
                  </td>
                  <td>
                    <button mat-stroked-button color="primary" (click)="saveItem(item)" [disabled]="kirana()!.isLocked">Save</button>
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
  readonly unitLabels = UNIT_LABELS;
  readonly statusEntries = Object.entries(KIRANA_STATUS_LABELS);
  readonly kirana = signal<KiranaListDetailDto | null>(null);

  ngOnInit(): void {
    this.service.getKiranaByOrder(this.orderId()).subscribe((res) => this.kirana.set(res.data));
  }

  generate(forceOverwrite: boolean): void {
    this.service.generateKirana(this.orderId(), forceOverwrite).subscribe({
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
}
