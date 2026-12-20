import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { LoadingService } from '../core/services/loading.service';
import { UserRole } from '../core/models/auth.models';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: UserRole[];
}

@Component({
  selector: 'smc-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatProgressBarModule
  ],
  template: `
    <mat-sidenav-container class="vh-100">
      <mat-sidenav
        [mode]="isHandset() ? 'over' : 'side'"
        [opened]="!isHandset() || sidenavOpen()"
        (closedStart)="sidenavOpen.set(false)"
        class="smc-sidenav"
        style="width: 260px; background: var(--smc-primary); color: #fff;">
        <div class="p-3 border-bottom border-white border-opacity-25">
          <div class="fs-5 fw-bold" style="font-family: 'Playfair Display', serif; color: var(--smc-accent);">
            Sai Morya Caterers
          </div>
          <small class="text-white-50">{{ authService.primaryRole() }} Portal</small>
        </div>

        <mat-nav-list class="pt-2">
          @for (item of visibleNavItems(); track item.route) {
            <a
              mat-list-item
              [routerLink]="item.route"
              routerLinkActive="smc-nav-active"
              (click)="isHandset() && sidenavOpen.set(false)"
              class="text-white">
              <mat-icon matListItemIcon class="text-white-50">{{ item.icon }}</mat-icon>
              <span matListItemTitle class="text-white">{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content class="d-flex flex-column" style="background: var(--smc-bg);">
        <mat-toolbar class="bg-white border-bottom px-3 d-flex justify-content-between">
          <div class="d-flex align-items-center gap-2">
            @if (isHandset()) {
              <button mat-icon-button (click)="sidenavOpen.set(!sidenavOpen())" aria-label="Toggle navigation">
                <mat-icon>menu</mat-icon>
              </button>
            }
            <span class="fw-semibold text-dark d-none d-sm-inline">Catering Management System</span>
          </div>

          <div class="d-flex align-items-center gap-2">
            <button mat-button [matMenuTriggerFor]="userMenu" class="d-flex align-items-center gap-1">
              <mat-icon>account_circle</mat-icon>
              <span>{{ authService.currentUser()?.fullName }}</span>
              <mat-icon>arrow_drop_down</mat-icon>
            </button>
            <mat-menu #userMenu="matMenu">
              <button mat-menu-item (click)="router.navigate(['/profile'])">
                <mat-icon>person</mat-icon>
                <span>My Profile</span>
              </button>
              <button mat-menu-item (click)="authService.logout()">
                <mat-icon>logout</mat-icon>
                <span>Logout</span>
              </button>
            </mat-menu>
          </div>
        </mat-toolbar>

        @if (loadingService.isLoading()) {
          <mat-progress-bar mode="indeterminate" color="accent" />
        }

        <main class="flex-grow-1 p-3 p-md-4 overflow-auto">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .smc-nav-active {
      background: rgba(244, 180, 26, 0.2) !important;
      border-left: 4px solid var(--smc-accent);
    }
  `]
})
export class MainLayoutComponent {
  readonly authService = inject(AuthService);
  readonly loadingService = inject(LoadingService);
  readonly router = inject(Router);
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly sidenavOpen = signal(false);
  readonly isHandset = toSignal(
    this.breakpointObserver.observe(Breakpoints.Handset).pipe(map((r) => r.matches)),
    { initialValue: false }
  );

  private readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard', roles: ['Customer', 'Manager', 'Employee', 'Admin'] },
    { label: 'Submit Inquiry', icon: 'add_circle', route: '/inquiries/new', roles: ['Customer'] },
    { label: 'Inquiries', icon: 'event_note', route: '/inquiries', roles: ['Customer', 'Manager', 'Admin'] },
    { label: 'Quotations', icon: 'request_quote', route: '/quotations', roles: ['Customer', 'Manager', 'Admin'] },
    { label: 'Orders', icon: 'assignment_turned_in', route: '/orders', roles: ['Customer', 'Manager', 'Admin'] },
    { label: 'Menu & Packages', icon: 'restaurant_menu', route: '/menus', roles: ['Customer', 'Manager', 'Admin'] },
    { label: 'Ingredients', icon: 'kitchen', route: '/ingredients', roles: ['Manager', 'Admin'] },
    { label: 'Recipes', icon: 'menu_book', route: '/recipes', roles: ['Manager', 'Admin'] },
    { label: 'Workforce', icon: 'groups', route: '/workforce', roles: ['Employee', 'Manager', 'Admin'] },
    { label: 'Payments', icon: 'payments', route: '/payments', roles: ['Customer', 'Employee', 'Manager', 'Admin'] },
    { label: 'Suppliers & Stock', icon: 'inventory_2', route: '/inventory', roles: ['Manager', 'Admin'] },
    { label: 'Reports', icon: 'bar_chart', route: '/reports', roles: ['Manager', 'Admin'] },
    { label: 'User Management', icon: 'manage_accounts', route: '/settings/users', roles: ['Admin'] },
    { label: 'My Profile', icon: 'person', route: '/profile', roles: ['Customer', 'Manager', 'Employee', 'Admin'] }
  ];

  readonly visibleNavItems = computed(() =>
    this.navItems.filter((item) => this.authService.hasRole(item.roles))
  );
}
