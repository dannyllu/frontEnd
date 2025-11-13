import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

// PrimeNG imports
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MenubarModule,
    ButtonModule,
    ToastModule
  ]
})
export class AppComponent implements OnInit {
  title = 'FactFront';

  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: 'pi pi-home',
      routerLink: '/dashboard'
    },
    {
      label: 'Clientes',
      icon: 'pi pi-users',
      routerLink: '/customers'
    },
    {
      label: 'Productos',
      icon: 'pi pi-shopping-bag',
      routerLink: '/products'
    },
    {
      label: 'Facturas',
      icon: 'pi pi-file',
      routerLink: '/invoices'
    }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Aquí puedes inicializar configuraciones si es necesario
  }

  isActiveRoute(route: string): boolean {
    return this.router.url === route;
  }
}
