import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { LoadingService } from '../core/services/loading.service';
import { I18nService } from '../core/services/i18n.service';
import { ThemeService } from '../core/services/theme.service';
import { NotificationDto, OperationsService } from '../core/services/operations.service';
import { UserRole } from '../core/models/auth.models';

interface NavItem {
  labelKey: string;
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
    MatBadgeModule,
    MatProgressBarModule
  ],
  template: `
    <mat-sidenav-container class="vh-100">
      <mat-sidenav
        [mode]="isHandset() ? 'over' : 'side'"
        [opened]="!isHandset() || sidenavOpen()"
        (closedStart)="sidenavOpen.set(false)"
        class="smc-sidenav d-flex flex-column"
        style="width: 268px; color: #fff;"
        [style.background]="themeService.activeTheme().sidebarBg">
        <div class="p-3 border-bottom border-white border-opacity-10 d-flex align-items-center gap-2">
          <div
            class="rounded-3 d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
            style="width: 40px; height: 40px; background: var(--smc-accent); color: var(--smc-primary); font-family: 'Playfair Display', serif; font-size: 18px;">
            SM
          </div>
          <div class="overflow-hidden">
            <div class="fs-6 fw-bold text-truncate" style="font-family: 'Playfair Display', serif; color: var(--smc-accent);">
              {{ i18n.t('brand') }}
            </div>
            <small class="text-white-50 d-block">{{ authService.primaryRole() }} Portal</small>
          </div>
        </div>

        <mat-nav-list class="pt-2 px-2 flex-grow-1">
          @for (item of visibleNavItems(); track item.route) {
            <a
              mat-list-item
              [routerLink]="item.route"
              routerLinkActive="smc-nav-active"
              (click)="isHandset() && sidenavOpen.set(false)"
              class="smc-nav-item rounded-3 mb-1 text-white">
              <mat-icon matListItemIcon class="text-white-50">{{ item.icon }}</mat-icon>
              <span matListItemTitle class="text-white small fw-medium">{{ i18n.t(item.labelKey) }}</span>
            </a>
          }
        </mat-nav-list>

        <div class="p-3 border-top border-white border-opacity-10 text-white-50" style="font-size: 11px;">
          Sai Morya Caterers • IST (Asia/Kolkata)
        </div>
      </mat-sidenav>

      <mat-sidenav-content class="d-flex flex-column" style="background: var(--smc-bg);">
        <mat-toolbar class="bg-white border-bottom px-3 px-md-4 d-flex justify-content-between" style="min-height: 64px;">
          <div class="d-flex align-items-center gap-2">
            @if (isHandset()) {
              <button mat-icon-button (click)="sidenavOpen.set(!sidenavOpen())" aria-label="Toggle navigation">
                <mat-icon>menu</mat-icon>
              </button>
            }
            <span class="fw-semibold text-dark d-none d-sm-inline">{{ i18n.t('subtitle') }}</span>
          </div>

          <div class="d-flex align-items-center gap-2">
            <button
              mat-stroked-button
              class="rounded-pill px-3"
              style="border-color: var(--smc-border); font-size: 12px;"
              (click)="i18n.toggleLanguage()">
              {{ i18n.lang() === 'en' ? 'मराठी' : 'English' }}
            </button>

            <button mat-icon-button [matMenuTriggerFor]="themeMenu" aria-label="Change color theme" title="Change Theme">
              <mat-icon>palette</mat-icon>
            </button>
            <mat-menu #themeMenu="matMenu">
              @for (t of themeService.themes; track t.id) {
                <button mat-menu-item (click)="themeService.selectTheme(t.id)">
                  <span
                    class="d-inline-block rounded-circle me-1 align-middle"
                    style="width: 12px; height: 12px; border: 1px solid #ccc;"
                    [style.background]="t.primary"></span>
                  <span
                    class="d-inline-block rounded-circle me-2 align-middle"
                    style="width: 12px; height: 12px; border: 1px solid #ccc;"
                    [style.background]="t.secondary"></span>
                  <span [class.fw-bold]="themeService.activeTheme().id === t.id">{{ t.name }}</span>
                </button>
              }
            </mat-menu>

            <button
              mat-icon-button
              [matMenuTriggerFor]="notifMenu"
              [matBadge]="unreadCount()"
              [matBadgeHidden]="unreadCount() === 0"
              matBadgeColor="warn"
              aria-label="Notifications">
              <mat-icon>notifications_none</mat-icon>
            </button>
            <mat-menu #notifMenu="matMenu">
              @if (notifications().length === 0) {
                <div class="px-3 py-2 text-muted small">{{ i18n.t('noNotifications') }}</div>
              } @else {
                @for (n of notifications(); track n.id) {
                  <button mat-menu-item (click)="markRead(n)">
                    <div class="small" [class.fw-bold]="!n.isRead">{{ n.title }}</div>
                    <div class="text-muted" style="font-size: 11px;">{{ n.message }}</div>
                  </button>
                }
              }
            </mat-menu>

            <button mat-button [matMenuTriggerFor]="userMenu" class="d-flex align-items-center gap-2 rounded-pill px-2">
              <span class="smc-avatar-pill">{{ userInitials() }}</span>
              <span class="d-none d-md-inline fw-medium">{{ authService.currentUser()?.fullName }}</span>
              <mat-icon>expand_more</mat-icon>
            </button>
            <mat-menu #userMenu="matMenu">
              <button mat-menu-item (click)="router.navigate(['/profile'])">
                <mat-icon>person</mat-icon>
                <span>{{ i18n.t('myProfile') }}</span>
              </button>
              <button mat-menu-item (click)="authService.logout()">
                <mat-icon>logout</mat-icon>
                <span>{{ i18n.t('logout') }}</span>
              </button>
            </mat-menu>
          </div>
        </mat-toolbar>

        @if (loadingService.isLoading()) {
          <mat-progress-bar mode="indeterminate" color="accent" />
        }

        <main class="flex-grow-1 p-3 p-md-4 overflow-auto">
          <div class="container-fluid px-0 smc-content-container" style="max-width: 1400px;">
            <router-outlet />
          </div>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .smc-content-container {
      container-type: inline-size;
    }
    .smc-nav-item:hover {
      background: rgba(255, 255, 255, 0.08);
    }
    .smc-nav-active {
      background: rgba(244, 180, 26, 0.22) !important;
      border-left: 4px solid var(--smc-accent);
    }
  `]
})
export class MainLayoutComponent implements OnInit {
  readonly authService = inject(AuthService);
  readonly loadingService = inject(LoadingService);
  readonly i18n = inject(I18nService);
  readonly themeService = inject(ThemeService);
  readonly router = inject(Router);
  private readonly ops = inject(OperationsService);
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly sidenavOpen = signal(false);
  readonly notifications = signal<NotificationDto[]>([]);
  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.isRead).length);
  readonly userInitials = computed(() => {
    const name = this.authService.currentUser()?.fullName ?? 'SM';
    return name
      .split(' ')
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  });

  readonly isHandset = toSignal(
    this.breakpointObserver.observe(Breakpoints.Handset).pipe(map((r) => r.matches)),
    { initialValue: false }
  );

  private readonly navItems: NavItem[] = [
    { labelKey: 'dashboard', icon: 'dashboard', route: '/dashboard', roles: ['Customer', 'Manager', 'Employee', 'Admin'] },
    { labelKey: 'submitInquiry', icon: 'add_circle', route: '/inquiries/new', roles: ['Customer'] },
    { labelKey: 'inquiries', icon: 'event_note', route: '/inquiries', roles: ['Customer', 'Manager', 'Admin'] },
    { labelKey: 'quotations', icon: 'request_quote', route: '/quotations', roles: ['Customer', 'Manager', 'Admin'] },
    { labelKey: 'orders', icon: 'assignment_turned_in', route: '/orders', roles: ['Customer', 'Manager', 'Admin'] },
    { labelKey: 'menus', icon: 'restaurant_menu', route: '/menus', roles: ['Customer', 'Manager', 'Admin'] },
    { labelKey: 'ingredients', icon: 'kitchen', route: '/ingredients', roles: ['Manager', 'Admin'] },
    { labelKey: 'recipes', icon: 'menu_book', route: '/recipes', roles: ['Manager', 'Admin'] },
    { labelKey: 'workforce', icon: 'groups', route: '/workforce', roles: ['Employee', 'Manager', 'Admin'] },
    { labelKey: 'payments', icon: 'payments', route: '/payments', roles: ['Customer', 'Employee', 'Manager', 'Admin'] },
    { labelKey: 'inventory', icon: 'inventory_2', route: '/inventory', roles: ['Manager', 'Admin'] },
    { labelKey: 'reports', icon: 'bar_chart', route: '/reports', roles: ['Manager', 'Admin'] },
    { labelKey: 'userManagement', icon: 'manage_accounts', route: '/settings/users', roles: ['Admin'] },
    { labelKey: 'businessSettings', icon: 'settings', route: '/settings/business', roles: ['Admin'] },
    { labelKey: 'myProfile', icon: 'person', route: '/profile', roles: ['Customer', 'Manager', 'Employee', 'Admin'] }
  ];

  readonly visibleNavItems = computed(() =>
    this.navItems.filter((item) => this.authService.hasRole(item.roles))
  );

  ngOnInit(): void {
    this.ops.getNotifications().subscribe({
      next: (res) => res.data && this.notifications.set(res.data),
      error: () => {}
    });
  }

  markRead(n: NotificationDto): void {
    if (!n.isRead) {
      this.ops.markNotificationRead(n.id).subscribe(() => {
        this.notifications.update((list) =>
          list.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
        );
      });
    }
  }
}
