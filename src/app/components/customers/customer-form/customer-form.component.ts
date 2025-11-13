import { Component, Input, Output, EventEmitter, OnChanges, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';

// PrimeNG imports
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CheckboxModule } from 'primeng/checkbox';

// Models and Services
import { Customer } from '../../../models/customer.model';
import { CustomerService } from '../../../services/customer.service';
import {Textarea} from 'primeng/textarea';

// Enums locales para el componente
export enum CustomerType {
  INDIVIDUAL = 'individual',
  BUSINESS = 'business',
  GOVERNMENT = 'government'
}

export enum CustomerStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}

@Component({
  selector: 'app-customer-form',
  templateUrl: './customer-form.component.html',
  styleUrls: ['./customer-form.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    InputNumberModule,
    ButtonModule,
    RadioButtonModule,
    CheckboxModule,
    Textarea
  ]
})
export class CustomerFormComponent implements OnInit {
  @Input() customer: Customer | null = null;
  @Output() save = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  customerForm!: FormGroup;
  loading = false;

  // Opciones para dropdowns
  customerTypes = [
    { label: 'Individual', value: CustomerType.INDIVIDUAL },
    { label: 'Empresa', value: CustomerType.BUSINESS },
    { label: 'Gobierno', value: CustomerType.GOVERNMENT }
  ];

  statusOptions = [
    { label: 'Activo', value: CustomerStatus.ACTIVE },
    { label: 'Inactivo', value: CustomerStatus.INACTIVE },
    { label: 'Suspendido', value: CustomerStatus.SUSPENDED }
  ];

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }



  initForm(): void {
    this.customerForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(2)]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.email]],
      phone: [''],
      address: [''],
      docNumber: [''],
      city: [''],
      country: [''],
      taxId: [''],
      customerType: [CustomerType.INDIVIDUAL, [Validators.required]],
      status: [CustomerStatus.ACTIVE, [Validators.required]],
      creditLimit: [0, [Validators.min(0)]],
      paymentTerms: [30, [Validators.min(0)]],
      notes: ['']
    });
  }

  generateCustomerCode(): void {
    const customerType = this.customerForm.get('customerType')?.value || CustomerType.INDIVIDUAL;
    this.customerService.generateCustomerCode(customerType).subscribe({
      next: (response) => {
        this.customerForm.patchValue({ code: response.code });
      },
      error: (error) => {
        console.error('Error generating customer code:', error);
        // Código por defecto si falla
        const prefix = customerType === CustomerType.BUSINESS ? 'EMP' :
          customerType === CustomerType.GOVERNMENT ? 'GOV' : 'IND';
        const timestamp = new Date().getTime().toString().slice(-4);
        this.customerForm.patchValue({ code: `${prefix}-${timestamp}` });
      }
    });
  }

  onCustomerTypeChange(): void {
    if (!this.customer) {
      this.generateCustomerCode();
    }
  }

  onSubmit(): void {
    if (this.customerForm.valid) {
      this.loading = true;

      const formValue = this.customerForm.value;

      if (this.customer?.id) {
        // Actualizar cliente existente
        const updateData = {
          code: formValue.code,
          name: formValue.name,
          email: formValue.email,
          phone: formValue.phone,
          address: formValue.address,
          city: formValue.city,
          country: formValue.country,
          taxId: formValue.taxId,
          customerType: formValue.customerType,
          status: formValue.status,
          creditLimit: formValue.creditLimit,
          paymentTerms: formValue.paymentTerms,
          notes: formValue.notes
        };

        this.customerService.updateCustomer(this.customer.id, updateData).subscribe({
          next: () => {
            this.handleSuccess('Cliente actualizado correctamente');
          },
          error: (error) => {
            this.handleError(error, 'actualizando');
          }
        });
      } else {
        // Crear nuevo cliente
        const createData = {
          code: formValue.code,
          name: formValue.name,
          email: formValue.email,
          phone: formValue.phone,
          address: formValue.address,
          city: formValue.city,
          country: formValue.country,
          taxId: formValue.taxId,
          customerType: formValue.customerType,
          creditLimit: formValue.creditLimit,
          paymentTerms: formValue.paymentTerms,
          notes: formValue.notes
        };

        this.customerService.createCustomer(createData).subscribe({
          next: () => {
            this.handleSuccess('Cliente creado correctamente');
          },
          error: (error) => {
            this.handleError(error, 'creando');
          }
        });
      }
    } else {
      this.markFormGroupTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Formulario inválido',
        detail: 'Por favor complete todos los campos requeridos correctamente'
      });
    }
  }

  private handleSuccess(message: string): void {
    this.loading = false;
    this.messageService.add({
      severity: 'success',
      summary: 'Éxito',
      detail: message
    });
    this.save.emit();
  }

  private handleError(error: any, action: string): void {
    this.loading = false;
    console.error(`Error ${action} customer:`, error);

    let errorDetail = `Error ${action} cliente`;
    if (error.error?.message) {
      errorDetail = error.error.message;
    } else if (error.message) {
      errorDetail = error.message;
    }

    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: errorDetail
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.customerForm.controls).forEach(key => {
      this.customerForm.get(key)?.markAsDirty();
    });
  }

  // Getters para fácil acceso en el template
  get code() { return this.customerForm.get('code'); }
  get name() { return this.customerForm.get('name'); }
  get email() { return this.customerForm.get('email'); }
  get customerType() { return this.customerForm.get('customerType'); }
}
