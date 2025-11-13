import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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

// Components
import { CustomerFormComponent } from '../customer-form/customer-form.component';

// Models and Services
import {Customer, CustomerType, CustomerStatus, CustomerResponse} from '../../../models/customer.model';
import { CustomerService } from '../../../services/customer.service';

interface StatusOption {
  label: string;
  value: CustomerStatus | null;
}

interface TypeOption {
  label: string;
  value: CustomerType | null;
}

interface Filters {
  status: CustomerStatus | null;
  type: CustomerType | null;
  search: string;
}

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss'],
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
    CustomerFormComponent
  ],
  providers: [ConfirmationService, MessageService]
})
export class CustomerListComponent implements OnInit, OnDestroy {
  customers: Customer[] = [];
  loading = false;
  customerDialog = false;
  selectedCustomer: Customer | null = null;
  totalRecords = 0;

  filters: Filters = {
    status: null,
    type: null,
    search: ''
  };

  statusOptions: StatusOption[] = [
    { label: 'Activo', value: CustomerStatus.ACTIVE },
    { label: 'Inactivo', value: CustomerStatus.INACTIVE },
    { label: 'Suspendido', value: CustomerStatus.SUSPENDED }
  ];

  typeOptions: TypeOption[] = [
    { label: 'Individual', value: CustomerType.INDIVIDUAL },
    { label: 'Empresa', value: CustomerType.BUSINESS },
    { label: 'Gobierno', value: CustomerType.GOVERNMENT }
  ];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(
    private customerService: CustomerService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.loadCustomers();

    // Configurar búsqueda con debounce
    this.searchSubject.pipe(
      takeUntil(this.destroy$),
      debounceTime(300)
    ).subscribe(() => {
      this.loadCustomers();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCustomers(): void {
    this.loading = true;

    this.customerService.getCustomers().subscribe({
      next: (custom: Customer[]) => {
        this.customers = custom;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error cargando clientes'
        });
        this.loading = false;
      }
    });
  }

  openNew(): void {
    this.selectedCustomer = null;
    this.customerDialog = true;
  }

  editCustomer(customer: Customer): void {
    this.selectedCustomer = { ...customer };
    this.customerDialog = true;
  }

  deleteCustomer(customer: Customer): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar al cliente ${customer.name}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.customerService.deleteCustomer(customer.id!).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Cliente eliminado correctamente'
            });
            this.loadCustomers();
          },
          error: (error: any) => {
            console.error('Error deleting customer:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Error eliminando cliente'
            });
          }
        });
      }
    });
  }

  updateCustomerStatus(customer: Customer, status: CustomerStatus): void {
    this.customerService.updateCustomerStatus(customer.id!, status).subscribe({
      next: (updatedCustomer) => {
        // Actualizar el cliente en la lista
        const index = this.customers.findIndex(c => c.id === customer.id);
        if (index !== -1) {
          this.customers[index] = updatedCustomer;
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Estado del cliente actualizado'
        });
      },
      error: (error) => {
        console.error('Error updating customer status:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error actualizando estado del cliente'
        });
      }
    });
  }

  onFilterChange(): void {
    this.loadCustomers();
  }

  onSearchChange(event: any): void {
    this.searchSubject.next(event.target.value);
  }

  onPageChange(event: any): void {
    this.loadCustomers();
  }

  onCustomerSaved(): void {
    this.customerDialog = false;
    this.loadCustomers();

    this.messageService.add({
      severity: 'success',
      summary: 'Éxito',
      detail: `Cliente ${this.selectedCustomer ? 'actualizado' : 'creado'} correctamente`
    });
  }

  onDialogHide(): void {
    this.selectedCustomer = null;
  }

  getStatusLabel(status: CustomerStatus): string {
    return this.customerService.getCustomerStatusLabel(status);
  }

  getStatusSeverity(status: CustomerStatus): "success" | "secondary" | "info" | "warn" | "danger" | null {
    switch (status) {
      case CustomerStatus.ACTIVE:
        return 'success';
      case CustomerStatus.INACTIVE:
        return 'warn';
      case CustomerStatus.SUSPENDED:
        return 'danger';
      default:
        return null;
    }
  }

  getTypeLabel(type: CustomerType): string {
    return this.customerService.getCustomerTypeLabel(type);
  }
}
