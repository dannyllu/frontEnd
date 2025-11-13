import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil, debounceTime } from 'rxjs';

// PrimeNG services
import { ConfirmationService, MessageService } from 'primeng/api';

// PrimeNG modules
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TooltipModule } from 'primeng/tooltip';
import {AutoComplete, AutoCompleteModule} from 'primeng/autocomplete';
import {DatePicker, DatePickerModule} from 'primeng/datepicker';
// Components
import { InvoiceFormComponent } from '../invoice-form/invoice-form.component';


// Models and Services
import { Invoice, InvoiceStatus, InvoiceService } from '../../../services/invoice.service';
import {InvoicePreviewComponent} from '../invoice-preview/invoice-preview.component';

interface StatusOption {
  label: string;
  value: InvoiceStatus | null;
}

interface Filters {
  status: InvoiceStatus | null;
  dateFrom: Date | null;
  dateTo: Date | null;
  search: string;
}

interface Stats {
  total: number;
  paid: number;
  overdue: number;
  draft: number;
  totalAmount: number;
}

@Component({
  selector: 'app-invoice-list',
  templateUrl: './invoice-list.component.html',
  styleUrls: ['./invoice-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ToolbarModule,
    ButtonModule,
    TableModule,
    TagModule,
    DialogModule,
    ConfirmDialogModule,
    ToastModule,
    InputTextModule,
    ProgressSpinnerModule,
    TooltipModule,
    InvoiceFormComponent,
    InvoicePreviewComponent,
    AutoComplete,
    DatePicker
  ],
  providers: [ConfirmationService, MessageService]
})
export class InvoiceListComponent implements OnInit, OnDestroy {
  invoices: Invoice[] = [];
  loading = false;
  invoiceDialog = false;
  previewDialog = false;
  selectedInvoice: Invoice | null = null;
  totalRecords = 0;

  filters: Filters = {
    status: null,
    dateFrom: null,
    dateTo: null,
    search: ''
  };
  filteredStatusOptions: StatusOption[] = [];
  statusOptions: StatusOption[] = [
    { label: 'Borrador', value: InvoiceStatus.DRAFT },
    { label: 'Enviada', value: InvoiceStatus.SENT },
    { label: 'Pagada', value: InvoiceStatus.PAID },
    { label: 'Vencida', value: InvoiceStatus.OVERDUE },
    { label: 'Cancelada', value: InvoiceStatus.CANCELLED }
  ];
  stats: Stats = {
    total: 0,
    paid: 0,
    overdue: 0,
    draft: 0,
    totalAmount: 0
  };



  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(
    private invoiceService: InvoiceService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadInvoices();
    this.loadStats();
    this.filteredStatusOptions = this.statusOptions;
    // Configurar búsqueda con debounce
    this.searchSubject.pipe(
      takeUntil(this.destroy$),
      debounceTime(300)
    ).subscribe(() => {
      this.loadInvoices();
    });
  }
  filterStatusOptions(event: any): void {
    const query = event.query.toLowerCase();
    this.filteredStatusOptions = this.statusOptions.filter(option =>
      option.label.toLowerCase().includes(query)
    );
  }
  onStatusSelect(event: any): void {
    this.filters.status = event.value;
    this.onFilterChange();
  }
  onStatusClear(): void {
    this.filters.status = null;
    this.onFilterChange();
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadInvoices(): void {
    this.loading = true;

    this.invoiceService.getInvoices().subscribe({
      next: (response) => {
        this.invoices = response.data;
        this.totalRecords = response.total;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading invoices:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error cargando facturas'
        });
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    this.invoiceService.getInvoiceStats().subscribe({
      next: (stats) => {
        this.stats = stats;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
      }
    });
  }

  // Método openNew que estaba faltando
  openNew(): void {
    this.selectedInvoice = null;
    this.invoiceDialog = true;
  }

  viewInvoice(invoice: Invoice): void {
    this.selectedInvoice = { ...invoice };
    this.previewDialog = true;
  }

  editInvoice(invoice: Invoice): void {
    this.selectedInvoice = { ...invoice };
    this.invoiceDialog = true;
  }

  deleteInvoice(invoice: Invoice): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la factura ${invoice.invoiceNumber}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.invoiceService.deleteInvoice(invoice.id!).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Factura eliminada correctamente'
            });
            this.loadInvoices();
            this.loadStats();
          },
          error: (error) => {
            console.error('Error deleting invoice:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Error eliminando factura'
            });
          }
        });
      }
    });
  }

  sendInvoice(invoice: Invoice): void {
    this.confirmationService.confirm({
      message: `¿Enviar factura ${invoice.invoiceNumber} al cliente por email?`,
      header: 'Enviar Factura',
      icon: 'pi pi-send',
      accept: () => {
        this.invoiceService.sendInvoiceByEmail(invoice.id!).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Factura enviada correctamente'
            });
            // Actualizar estado a "sent"
            this.updateInvoiceStatus(invoice, InvoiceStatus.SENT);
          },
          error: (error) => {
            console.error('Error sending invoice:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Error enviando factura'
            });
          }
        });
      }
    });
  }

  downloadPdf(invoice: Invoice): void {
    this.invoiceService.downloadInvoicePdf(invoice.id!).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `factura-${invoice.invoiceNumber}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);

        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'PDF descargado correctamente'
        });
      },
      error: (error) => {
        console.error('Error downloading PDF:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error descargando PDF'
        });
      }
    });
  }

  exportInvoices(): void {
    this.messageService.add({
      severity: 'info',
      summary: 'Exportar',
      detail: 'Funcionalidad de exportación en desarrollo'
    });
  }

  onFilterChange(): void {
    this.loadInvoices();
  }

  onSearchChange(event: any): void {
    this.searchSubject.next(event.target.value);
  }

  onPageChange(event: any): void {
    this.loadInvoices();
  }

  onInvoiceSaved(invoice?: Invoice): void {
    this.invoiceDialog = false;
    this.loadInvoices();
    this.loadStats();

    if (invoice) {
      this.messageService.add({
        severity: 'success',
        summary: 'Éxito',
        detail: `Factura ${this.selectedInvoice ? 'actualizada' : 'creada'} correctamente`
      });
    }
  }

  onDialogHide(): void {
    this.selectedInvoice = null;
  }

  updateInvoiceStatus(invoice: Invoice, status: InvoiceStatus): void {
    this.invoiceService.updateInvoiceStatus(invoice.id!, status).subscribe({
      next: (updatedInvoice) => {
        // Actualizar la factura en la lista
        const index = this.invoices.findIndex(i => i.id === invoice.id);
        if (index !== -1) {
          this.invoices[index] = updatedInvoice;
        }
      },
      error: (error) => {
        console.error('Error updating invoice status:', error);
      }
    });
  }

  isInvoiceOverdue(invoice: Invoice): boolean {
    if (invoice.status === InvoiceStatus.PAID || invoice.status === InvoiceStatus.CANCELLED) {
      return false;
    }

    const dueDate = new Date(invoice.dueDate);
    const today = new Date();
    return dueDate < today;
  }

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
}
