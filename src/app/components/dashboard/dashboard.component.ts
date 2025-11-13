import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

// PrimeNG modules
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';

// Models and Services
import { Invoice, InvoiceStatus } from '../../services/invoice.service';
import { InvoiceService } from '../../services/invoice.service';
import { CustomerService } from '../../services/customer.service';
import { ProductService } from '../../services/product.service';

interface DashboardStats {
  totalCustomers: number;
  totalProducts: number;
  totalInvoices: number;
  totalRevenue: number;
}

interface RecentInvoice {
  invoiceNumber: string;
  customerName: string;
  issueDate: Date;
  total: number;
  status: InvoiceStatus;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    TableModule,
    TagModule,
    SkeletonModule
  ]
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats = {
    totalCustomers: 0,
    totalProducts: 0,
    totalInvoices: 0,
    totalRevenue: 0
  };

  recentInvoices: RecentInvoice[] = [];
  loading = false;

  constructor(
    private invoiceService: InvoiceService,
    private customerService: CustomerService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;

    // Cargar estadísticas de clientes
    this.customerService.getCustomerStats().subscribe({
      next: (customerStats) => {
        this.stats.totalCustomers = customerStats.total;
      },
      error: (error) => {
        console.error('Error loading customer stats:', error);
      }
    });

    // Cargar productos
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.stats.totalProducts = products.length;
      },
      error: (error) => {
        console.error('Error loading products:', error);
      }
    });

    // Cargar estadísticas de facturas
    this.invoiceService.getInvoiceStats().subscribe({
      next: (invoiceStats) => {
        this.stats.totalInvoices = invoiceStats.total;
        this.stats.totalRevenue = invoiceStats.totalAmount || 0;
      },
      error: (error) => {
        console.error('Error loading invoice stats:', error);
      }
    });

    // Cargar facturas recientes
    this.invoiceService.getInvoices().subscribe({
      next: (invoiceResponse) => {
        this.recentInvoices = invoiceResponse.data.map(invoice => ({
          invoiceNumber: invoice.invoiceNumber,
          customerName: invoice.clientName,
          issueDate: new Date(invoice.issueDate),
          total: invoice.total,
          status: invoice.status
        }));
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading recent invoices:', error);
        this.loading = false;
      }
    });
  }

  // Método corregido - Usa "warn" en lugar de "warning"
  getStatusSeverity(status: InvoiceStatus): "success" | "secondary" | "info" | "warn" | "danger" | null {
    switch (status) {
      case InvoiceStatus.PAID:
        return 'success';
      case InvoiceStatus.DRAFT:
        return 'secondary';
      case InvoiceStatus.SENT:
        return 'info';
      case InvoiceStatus.OVERDUE:
        return 'danger';
      case InvoiceStatus.CANCELLED:
        return 'warn'; // Cambiado de 'warning' a 'warn'
      default:
        return null;
    }
  }

  // Método para obtener etiqueta del estado
  getStatusLabel(status: InvoiceStatus): string {
    const labels = {
      [InvoiceStatus.DRAFT]: 'Borrador',
      [InvoiceStatus.SENT]: 'Enviada',
      [InvoiceStatus.PAID]: 'Pagada',
      [InvoiceStatus.OVERDUE]: 'Vencida',
      [InvoiceStatus.CANCELLED]: 'Cancelada'
    };
    return labels[status] || 'Desconocido';
  }
}
