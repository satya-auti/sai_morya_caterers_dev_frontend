import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { AuthService } from '../core/services/auth.service';
import { DashboardSummaryDto, OperationsService } from '../core/services/operations.service';

Chart.register(...registerables);

@Component({
  selector: 'smc-role-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="smc-card p-4 mb-4">
      <h2 class="smc-brand-heading h3 mb-1">Welcome, {{ authService.currentUser()?.fullName }}</h2>
      <p class="text-muted mb-0">
        Role: <span class="badge" style="background: var(--smc-secondary);">{{ authService.primaryRole() }}</span>
      </p>
    </div>

    @if (dashboard(); as d) {
      <div class="row g-3 mb-4">
        @for (entry of metricEntries(); track entry.key) {
          <div class="col-sm-6 col-lg-3">
            <div class="smc-card p-3 h-100">
              <div class="small text-muted">{{ entry.label }}</div>
              <div class="fs-4 fw-bold mt-1" style="color: var(--smc-primary);">
                {{ entry.isCurrency ? ('₹' + (entry.value | number: '1.0-0')) : entry.value }}
              </div>
            </div>
          </div>
        }
      </div>

      @if (d.monthlyChart.length > 0) {
        <div class="smc-card p-4">
          <h3 class="h6 fw-semibold mb-3">Monthly Booking & Revenue Summary</h3>
          <div style="height: 300px;">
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
  readonly metricEntries = signal<{ key: string; label: string; value: number; isCurrency: boolean }[]>([]);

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
            key.includes('Payment')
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
            backgroundColor: '#6d1d26'
          },
          {
            label: 'Bookings',
            data: d.monthlyChart.map((m) => m.bookingsCount),
            backgroundColor: '#e87a1e'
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
