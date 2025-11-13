import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'customers',
    loadComponent: () => import('./components/customers/customer-list/customer-list.component').then(m => m.CustomerListComponent)
  },
  {
    path: 'products',
    loadComponent: () => import('./components/product/product-list/product-list.component').then(m => m.ProductListComponent)
  },
  {
    path: 'invoices',
    loadComponent: () => import('./components/invoice/invoice-list/invoice-list.component').then(m => m.InvoiceListComponent)
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
