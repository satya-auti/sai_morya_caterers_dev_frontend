import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { InquiryService } from '../core/services/inquiry.service';
import { QuotationOrderService } from '../core/services/quotation-order.service';
import { NotificationToastService } from '../core/services/notification-toast.service';
import { MEAL_TYPE_LABELS } from '../core/models/catering.models';

@Component({
  selector: 'smc-quotation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <div class="smc-card p-4">
      <h2 class="smc-brand-heading h4 mb-3">Prepare Quotation</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="row g-3 mb-3">
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Valid Until Date</mat-label>
              <input matInput type="date" formControlName="validUntilDate" />
            </mat-form-field>
          </div>
          <div class="col-md-4">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Required Advance (₹)</mat-label>
              <input matInput type="number" formControlName="requiredAdvanceAmount" />
            </mat-form-field>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-2">
          <h3 class="h6 fw-semibold mb-0">Quotation Line Items</h3>
          <button mat-stroked-button color="primary" type="button" (click)="addItem()">
            <mat-icon>add</mat-icon> Add Line Item
          </button>
        </div>

        <div formArrayName="items" class="mb-3">
          @for (item of items.controls; track $index) {
            <div [formGroupName]="$index" class="row g-2 align-items-center border rounded p-2 mb-2 bg-light">
              <div class="col-md-5">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Description</mat-label>
                  <input matInput formControlName="description" />
                </mat-form-field>
              </div>
              <div class="col-md-3">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Guest Count</mat-label>
                  <input matInput type="number" formControlName="guestCount" />
                </mat-form-field>
              </div>
              <div class="col-md-3">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Rate / Person (₹)</mat-label>
                  <input matInput type="number" formControlName="ratePerPerson" />
                </mat-form-field>
              </div>
              <div class="col-md-1">
                @if (items.length > 1) {
                  <button mat-icon-button color="warn" type="button" (click)="items.removeAt($index)">
                    <mat-icon>delete</mat-icon>
                  </button>
                }
              </div>
            </div>
          }
        </div>

        <div class="row g-2 mb-3">
          <div class="col-md-2">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Staff Charges</mat-label>
              <input matInput type="number" formControlName="staffCharges" />
            </mat-form-field>
          </div>
          <div class="col-md-2">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Transport</mat-label>
              <input matInput type="number" formControlName="transportationCharges" />
            </mat-form-field>
          </div>
          <div class="col-md-2">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Equipment</mat-label>
              <input matInput type="number" formControlName="equipmentCharges" />
            </mat-form-field>
          </div>
          <div class="col-md-2">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Discount</mat-label>
              <input matInput type="number" formControlName="discountAmount" />
            </mat-form-field>
          </div>
          <div class="col-md-2">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Tax</mat-label>
              <input matInput type="number" formControlName="taxAmount" />
            </mat-form-field>
          </div>
        </div>

        <mat-form-field appearance="outline" class="w-100 mb-3">
          <mat-label>Terms & Conditions</mat-label>
          <textarea matInput rows="2" formControlName="termsAndConditions"></textarea>
        </mat-form-field>

        <button mat-flat-button class="smc-btn-primary px-4" type="submit" [disabled]="submitting()">
          {{ submitting() ? 'Saving...' : 'Save Quotation' }}
        </button>
      </form>
    </div>
  `
})
export class QuotationFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly inquiryService = inject(InquiryService);
  private readonly quotationService = inject(QuotationOrderService);
  private readonly toast = inject(NotificationToastService);

  readonly submitting = signal(false);

  readonly form = this.fb.nonNullable.group({
    customerId: ['', Validators.required],
    inquiryId: [<string | null>null],
    validUntilDate: ['', Validators.required],
    additionalFoodCharges: [0],
    staffCharges: [0],
    transportationCharges: [0],
    equipmentCharges: [0],
    otherCharges: [0],
    discountAmount: [0],
    taxAmount: [0],
    requiredAdvanceAmount: [0],
    termsAndConditions: ['50% advance on confirmation. Balance payable on function day.'],
    notes: [''],
    items: this.fb.array([])
  });

  get items(): FormArray {
    return this.form.controls.items;
  }

  ngOnInit(): void {
    const inquiryId = this.route.snapshot.queryParamMap.get('inquiryId');
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    this.form.patchValue({ validUntilDate: nextWeek });

    if (inquiryId) {
      this.inquiryService.getById(inquiryId).subscribe((res) => {
        if (res.data) {
          this.form.patchValue({
            customerId: res.data.customerId,
            inquiryId: res.data.id
          });
          res.data.mealSchedules.forEach((m) => {
            this.items.push(
              this.fb.nonNullable.group({
                mealDate: [<string | null>m.mealDate],
                mealType: [<number | null>m.mealType],
                description: [`${m.mealDate} - ${MEAL_TYPE_LABELS[m.mealType]} ${m.menuPackageName ? '(' + m.menuPackageName + ')' : ''}`, Validators.required],
                menuPackageId: [<string | null>(m.menuPackageId ?? null)],
                guestCount: [m.expectedGuests, Validators.required],
                ratePerPerson: [400, Validators.required]
              })
            );
          });
        }
      });
    } else {
      this.addItem();
    }
  }

  addItem(): void {
    this.items.push(
      this.fb.nonNullable.group({
        mealDate: [<string | null>null],
        mealType: [<number | null>null],
        description: ['', Validators.required],
        menuPackageId: [<string | null>null],
        guestCount: [100, Validators.required],
        ratePerPerson: [400, Validators.required]
      })
    );
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.submitting.set(true);
    this.quotationService.createQuotation(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.toast.success('Quotation prepared.');
        if (res.data) this.router.navigate(['/quotations', res.data.id]);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error(err?.error?.message ?? 'Failed to create quotation.');
      }
    });
  }
}
