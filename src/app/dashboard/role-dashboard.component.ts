import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Chart, registerables } from 'chart.js';
import { AuthService } from '../core/services/auth.service';
import { DashboardSummaryDto, OperationsService } from '../core/services/operations.service';

Chart.register(...registerables);

@Component({
  selector: 'smc-role-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule],
  template: `
    <div class="smc-hero-banner p-4 p-md-5 mb-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
      <div>
        <span class="badge rounded-pill mb-2 px-3 py-1" style="background: rgba(255,255,255,0.18); color: var(--smc-accent);">
          {{ authService.primaryRole() }} Dashboard
        </span>
        <h2 class="h2 fw-bold mb-1" style="font-family: 'Playfair Display', serif;">
          Namaskar, {{ authService.currentUser()?.fullName }}
        </h2>
        <p class="mb-0 text-white-50">Sai Morya Caterers — Real-time Operations & Business Overview</p>
      </div>

      <div class="d-flex gap-2 flex-wrap">
        @if (authService.primaryRole() === 'Customer') {
          <a mat-flat-button style="background: var(--smc-accent); color: var(--smc-primary); font-weight: 600;" routerLink="/inquiries/new">
            + Submit New Inquiry
          </a>
          <a mat-stroked-button class="text-white border-white" routerLink="/orders">My Orders</a>
        } @else if (authService.hasRole(['Admin', 'Manager'])) {
          <a mat-flat-button style="background: var(--smc-accent); color: var(--smc-primary); font-weight: 600;" routerLink="/orders/new">
            + New Order
          </a>
          <a mat-stroked-button class="text-white border-white" routerLink="/inquiries">View Inquiries</a>
          <a mat-stroked-button class="text-white border-white" routerLink="/reports">Reports</a>
        } @else {
          <a mat-flat-button style="background: var(--smc-accent); color: var(--smc-primary); font-weight: 600;" routerLink="/workforce">
            My Assignments
          </a>
          <a mat-stroked-button class="text-white border-white" routerLink="/payments">My Payments</a>
        }
      </div>
    </div>

    @if (dashboard(); as d) {
      <div class="row g-3 mb-4">
        @for (entry of metricEntries(); track entry.key) {
          <div class="col-sm-6 col-lg-3">
            <div class="smc-kpi-card p-3 h-100 d-flex justify-content-between align-items-start" [style.border-top-color]="entry.accent">
              <div>
                <div class="small text-muted fw-medium">{{ entry.label }}</div>
                <div class="fs-3 fw-bold mt-1" style="color: var(--smc-text);">
                  {{ entry.isCurrency ? ('₹' + (entry.value | number: '1.0-0')) : entry.value }}
                </div>
              </div>
              <span class="smc-kpi-icon">
                <mat-icon>{{ entry.icon }}</mat-icon>
              </span>
            </div>
          </div>
        }
      </div>

      @if (d.monthlyChart.length > 0) {
        <div class="smc-card p-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h3 class="smc-brand-heading h5 mb-0">Monthly Booking & Revenue Summary</h3>
            <span class="small text-muted">Last 12 active months</span>
          </div>
          <div style="height: 320px;">
            <canvas #revenueCanvas></canvas>
          </div>
        </div>
      }
    }
  `
})
export class RoleDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly authService = inject(AuthService);
  private readonly ops = inject(OperationsService);

  @ViewChild('revenueCanvas') revenueCanvas?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  readonly dashboard = signal<DashboardSummaryDto | null>(null);
  readonly metricEntries = signal<{ key: string; label: string; value: number; isCurrency: boolean; icon: string; accent: string }[]>([]);

  ngOnInit(): void {
    this.ops.getDashboard().subscribe((res) => {
      if (res.data) {
        this.dashboard.set(res.data);
        const list = Object.entries(res.data.metrics).map(([key, value]) => ({
          key,
          label: key.replace(/([A-Z])/g, ' $1').trim(),
          value,
          isCurrency:
            key.includes('Value') ||
            key.includes('Amount') ||
            key.includes('Paid') ||
            key.includes('Balance') ||
            key.includes('Received') ||
            key.includes('Expenses') ||
            key.includes('Profit') ||
            key.includes('Payment'),
          icon: this.resolveIcon(key),
          accent: this.resolveAccent(key)
        }));
        this.metricEntries.set(list);
        setTimeout(() => this.renderChart(), 50);
      }
    });
  }

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private resolveIcon(key: string): string {
    if (key.includes('Inquir')) return 'event_note';
    if (key.includes('Profit') || key.includes('Revenue') || key.includes('Value')) return 'trending_up';
    if (key.includes('Payment') || key.includes('Paid') || key.includes('Balance')) return 'payments';
    if (key.includes('LowStock')) return 'warning_amber';
    if (key.includes('Customer') || key.includes('Employee')) return 'groups';
    return 'assignment_turned_in';
  }

  private resolveAccent(key: string): string {
    if (key.includes('LowStock') || key.includes('Pending') || key.includes('Balance')) return '#e87a1e';
    if (key.includes('Profit') || key.includes('Confirmed') || key.includes('Completed')) return '#1f6f43';
    return '#6d1d26';
  }

  private renderChart(): void {
    const d = this.dashboard();
    if (!d || d.monthlyChart.length === 0 || !this.revenueCanvas) return;

    this.chart?.destroy();
    this.chart = new Chart(this.revenueCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: d.monthlyChart.map((m) => m.month),
        datasets: [
          {
            label: 'Revenue (₹)',
            data: d.monthlyChart.map((m) => m.revenue),
            backgroundColor: '#6d1d26',
            borderRadius: 6
          },
          {
            label: 'Bookings',
            data: d.monthlyChart.map((m) => m.bookingsCount),
            backgroundColor: '#e87a1e',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }
}
