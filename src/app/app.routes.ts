import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./authentication/login/login.component').then((m) => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./authentication/register/register.component').then((m) => m.RegisterComponent)
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./authentication/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent)
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./authentication/reset-password/reset-password.component').then((m) => m.ResetPasswordComponent)
      },
      { path: '', pathMatch: 'full', redirectTo: 'login' }
    ]
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/role-dashboard.component').then((m) => m.RoleDashboardComponent)
      },
      {
        path: 'menus',
        canActivate: [roleGuard(['Customer', 'Manager', 'Admin'])],
        loadComponent: () => import('./menus/menu-management.component').then((m) => m.MenuManagementComponent)
      },
      {
        path: 'inquiries',
        canActivate: [roleGuard(['Customer', 'Manager', 'Admin'])],
        children: [
          {
            path: '',
            loadComponent: () => import('./inquiries/inquiry-list.component').then((m) => m.InquiryListComponent)
          },
          {
            path: 'new',
            canActivate: [roleGuard(['Customer'])],
            loadComponent: () => import('./inquiries/inquiry-form.component').then((m) => m.InquiryFormComponent)
          },
          {
            path: ':id',
            loadComponent: () => import('./inquiries/inquiry-detail.component').then((m) => m.InquiryDetailComponent)
          }
        ]
      },
      {
        path: 'quotations',
        canActivate: [roleGuard(['Customer', 'Manager', 'Admin'])],
        children: [
          {
            path: '',
            loadComponent: () => import('./quotations/quotation-list.component').then((m) => m.QuotationListComponent)
          },
          {
            path: 'new',
            canActivate: [roleGuard(['Manager', 'Admin'])],
            loadComponent: () => import('./quotations/quotation-form.component').then((m) => m.QuotationFormComponent)
          },
          {
            path: ':id',
            loadComponent: () => import('./quotations/quotation-detail.component').then((m) => m.QuotationDetailComponent)
          }
        ]
      },
      {
        path: 'orders',
        canActivate: [roleGuard(['Customer', 'Manager', 'Admin'])],
        children: [
          {
            path: '',
            loadComponent: () => import('./orders/order-list.component').then((m) => m.OrderListComponent)
          },
          {
            path: 'new',
            canActivate: [roleGuard(['Manager', 'Admin'])],
            loadComponent: () => import('./orders/order-form.component').then((m) => m.OrderFormComponent)
          },
          {
            path: ':id',
            loadComponent: () => import('./orders/order-detail.component').then((m) => m.OrderDetailComponent)
          }
        ]
      },
      {
        path: 'ingredients',
        canActivate: [roleGuard(['Manager', 'Admin'])],
        loadComponent: () => import('./ingredients/ingredient-master.component').then((m) => m.IngredientMasterComponent)
      },
      {
        path: 'recipes',
        canActivate: [roleGuard(['Manager', 'Admin'])],
        loadComponent: () => import('./recipes/recipe-management.component').then((m) => m.RecipeManagementComponent)
      },
      {
        path: 'kirana/:orderId',
        canActivate: [roleGuard(['Manager', 'Admin'])],
        loadComponent: () => import('./kirana/kirana-list.component').then((m) => m.KiranaListComponent)
      },
      {
        path: 'expenses/:orderId',
        canActivate: [roleGuard(['Manager', 'Admin'])],
        loadComponent: () => import('./expenses/order-expenses.component').then((m) => m.OrderExpensesComponent)
      },
      {
        path: 'workforce',
        canActivate: [roleGuard(['Employee', 'Manager', 'Admin'])],
        loadComponent: () => import('./assignments/workforce.component').then((m) => m.WorkforceComponent)
      },
      {
        path: 'payments',
        canActivate: [roleGuard(['Customer', 'Employee', 'Manager', 'Admin'])],
        loadComponent: () => import('./payments/payments.component').then((m) => m.PaymentsComponent)
      },
      {
        path: 'inventory',
        canActivate: [roleGuard(['Manager', 'Admin'])],
        loadComponent: () => import('./inventory/suppliers-inventory.component').then((m) => m.SuppliersInventoryComponent)
      },
      {
        path: 'reports',
        canActivate: [roleGuard(['Manager', 'Admin'])],
        loadComponent: () => import('./reports/reports.component').then((m) => m.ReportsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./authentication/profile/profile.component').then((m) => m.ProfileComponent)
      },
      {
        path: 'settings/users',
        canActivate: [roleGuard(['Admin'])],
        loadComponent: () =>
          import('./settings/user-management/user-management.component').then((m) => m.UserManagementComponent)
      },
      {
        path: 'settings/business',
        canActivate: [roleGuard(['Admin'])],
        loadComponent: () =>
          import('./settings/business-settings/business-settings.component').then((m) => m.BusinessSettingsComponent)
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' }
    ]
  },
  {
    path: 'health',
    loadComponent: () =>
      import('./shared/components/system-status.component').then((m) => m.SystemStatusComponent)
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
