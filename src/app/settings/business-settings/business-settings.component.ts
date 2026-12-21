import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { OperationsService } from '../../core/services/operations.service';
import { NotificationToastService } from '../../core/services/notification-toast.service';

@Component({
  selector: 'smc-business-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="smc-card p-4" style="max-width: 720px;">
      <h2 class="smc-brand-heading h4 mb-3">Business Settings</h2>

      <div class="row g-3">
        @for (s of settings(); track s.key) {
          <div class="col-12">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>{{ s.key }}</mat-label>
              <input matInput [(ngModel)]="s.value" />
              @if (s.description) {
                <mat-hint>{{ s.description }}</mat-hint>
              }
            </mat-form-field>
          </div>
        }
      </div>

      <button mat-flat-button class="smc-btn-primary mt-2" (click)="save()">Save Settings</button>
    </div>
  `
})
export class BusinessSettingsComponent implements OnInit {
  private readonly ops = inject(OperationsService);
  private readonly toast = inject(NotificationToastService);

  readonly settings = signal<{ key: string; value: string; description?: string }[]>([
    { key: 'Business:Name', value: 'Sai Morya Caterers', description: 'Displayed on PDFs and headers' },
    { key: 'Business:Phone', value: '+91 9876543210', description: 'Caterer contact shown on Customer Kirana & Quotations' },
    { key: 'Business:Address', value: 'Pune, Maharashtra', description: 'Business office address' }
  ]);

  ngOnInit(): void {
    this.ops.getSettings().subscribe((r) => {
      if (r.data && r.data.length > 0) {
        this.settings.set(r.data);
      }
    });
  }

  save(): void {
    this.ops.saveSettings(this.settings()).subscribe({
      next: () => this.toast.success('Business settings saved.'),
      error: (err) => this.toast.error(err?.error?.message ?? 'Failed to save settings.')
    });
  }
}
