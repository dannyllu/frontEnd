import { Component, Input, Output, EventEmitter, OnInit, OnChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';

// PrimeNG imports
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { AutoCompleteModule } from 'primeng/autocomplete';

// Models and Services
import { Invoice, InvoiceItem, InvoiceStatus } from '../../../services/invoice.service';
import { Product } from '../../../models/product.model';
import { Customer } from '../../../models/customer.model';
import { ProductService } from '../../../services/product.service';
import { CustomerService } from '../../../services/customer.service';
import {Textarea} from 'primeng/textarea';

@Component({
  selector: 'app-invoice-form',
  templateUrl: './invoice-form.component.html',
  styleUrls: ['./invoice-form.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    InputNumberModule,
    ButtonModule,
    TableModule,
    DialogModule,
    AutoCompleteModule,
    Textarea
  ]
})
export class InvoiceFormComponent implements OnInit, OnChanges {
  @Input() invoice: Invoice | null = null;
  @Output() save = new EventEmitter<Invoice>();
  @Output() cancel = new EventEmitter<void>();

  invoiceForm!: FormGroup;
  loading = false;
  products: Product[] = [];
  customers: { id: string; name: string; code: string }[] = [];
  filteredProducts: Product[] = [];
  productDialog = false;
  selectedProduct: Product | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private customerService: CustomerService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadProducts();
    this.loadCustomers();
  }

  ngOnChanges(): void {
    if (this.invoice) {
      this.patchFormValues();
    } else {
      this.initForm();
      this.setDefaultDates();
      this.generateInvoiceNumber();
    }
  }

  initForm(): void {
    this.invoiceForm = this.fb.group({
      invoiceNumber: ['', [Validators.required]],
      clientName: ['', [Validators.required]],
      clientEmail: ['', [Validators.email]],
      clientAddress: [''],
      issueDate: [new Date(), [Validators.required]],
      dueDate: [this.getDefaultDueDate(), [Validators.required]],
      items: this.fb.array([], [Validators.required, Validators.minLength(1)]),
      notes: [''],
      status: [InvoiceStatus.DRAFT]
    });
  }

  patchFormValues(): void {
    if (this.invoice) {
      this.invoiceForm.patchValue({
        invoiceNumber: this.invoice.invoiceNumber,
        clientName: this.invoice.clientName,
        clientEmail: this.invoice.clientEmail,
        clientAddress: this.invoice.clientAddress,
        issueDate: new Date(this.invoice.issueDate),
        dueDate: new Date(this.invoice.dueDate),
        notes: this.invoice.notes,
        status: this.invoice.status
      });

      // Limpiar items existentes
      this.items.clear();

      // Agregar items de la factura
      this.invoice.items.forEach(item => {
        this.addItem(item);
      });
    }
  }

  setDefaultDates(): void {
    const today = new Date();
    const dueDate = this.getDefaultDueDate();

    this.invoiceForm.patchValue({
      issueDate: today,
      dueDate: dueDate
    });
  }

  getDefaultDueDate(): Date {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30); // 30 días por defecto
    return dueDate;
  }

  generateInvoiceNumber(): void {
    const timestamp = new Date().getTime().toString().slice(-6);
    const invoiceNumber = `FAC-${timestamp}`;
    this.invoiceForm.patchValue({ invoiceNumber });
  }

  // Items management
  get items(): FormArray {
    return this.invoiceForm.get('items') as FormArray;
  }

  createItem(item?: InvoiceItem): FormGroup {
    return this.fb.group({
      productId: [item?.productId || '', [Validators.required]],
      productCode: [item?.productCode || ''],
      productName: [item?.productName || '', [Validators.required]],
      description: [item?.description || ''],
      quantity: [item?.quantity || 1, [Validators.required, Validators.min(1)]],
      unitPrice: [item?.unitPrice || 0, [Validators.required, Validators.min(0.01)]],
      taxRate: [item?.taxRate || 0, [Validators.required, Validators.min(0), Validators.max(1)]],
      total: [item?.total || 0]
    });
  }

  addItem(item?: InvoiceItem): void {
    this.items.push(this.createItem(item));
    this.calculateTotals();
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
    this.calculateTotals();
  }

  // Product selection
  onProductSelect(event: any, index: number): void {
    const product = this.products.find(p => p.id === event.value);
    if (product) {
      const itemGroup = this.items.at(index);
      itemGroup.patchValue({
        productCode: product.id,
        productName: product.name,
        description: product.description,
        unitPrice: product.price
      });
      this.calculateItemTotal(index);
    }
  }

  calculateItemTotal(index: number): void {
    const itemGroup = this.items.at(index);
    const quantity = itemGroup.get('quantity')?.value || 0;
    const unitPrice = itemGroup.get('unitPrice')?.value || 0;
    const taxRate = itemGroup.get('taxRate')?.value || 0;

    const subtotal = quantity * unitPrice;
    const total = subtotal + (subtotal * taxRate);

    itemGroup.patchValue({
      total: Number(total.toFixed(2))
    }, { emitEvent: false });

    this.calculateTotals();
  }

  calculateTotals(): void {
    const items = this.items.value;
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.quantity * item.unitPrice), 0);
    const taxAmount = items.reduce((sum: number, item: any) => {
      const itemTotal = item.quantity * item.unitPrice;
      return sum + (itemTotal * item.taxRate);
    }, 0);
    const total = subtotal + taxAmount;

    // Emitir los totales si es necesario
    console.log('Subtotal:', subtotal, 'Tax:', taxAmount, 'Total:', total);
  }

  // Data loading
  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error cargando productos'
        });
      }
    });
  }

  loadCustomers(): void {
    this.customerService.getCustomersForDropdown().subscribe({
      next: (customers) => {
        this.customers = customers;
      },
      error: (error) => {
        console.error('Error loading customers:', error);
      }
    });
  }

  filterProducts(event: any): void {
    const query = event.query.toLowerCase();
    this.filteredProducts = this.products.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.code.toLowerCase().includes(query)
    );
  }

  // Form actions
  onSubmit(): void {
    if (this.invoiceForm.valid && this.items.length > 0) {
      this.loading = true;

      const formValue = this.invoiceForm.value;
      const invoiceData: Invoice = {
        ...formValue,
        id: this.invoice?.id,
        items: formValue.items,
        subtotal: this.calculateSubtotal(),
        taxAmount: this.calculateTaxAmount(),
        total: this.calculateTotal(),
        issueDate: formValue.issueDate.toISOString(),
        dueDate: formValue.dueDate.toISOString()
      };

      this.save.emit(invoiceData);
      this.loading = false;
    } else {
      this.markFormGroupTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Formulario inválido',
        detail: 'Por favor complete todos los campos requeridos y agregue al menos un item'
      });
    }
  }

  calculateSubtotal(): number {
    const items = this.items.value;
    return items.reduce((sum: number, item: any) => sum + (item.quantity * item.unitPrice), 0);
  }

  calculateTaxAmount(): number {
    const items = this.items.value;
    return items.reduce((sum: number, item: any) => {
      const itemTotal = item.quantity * item.unitPrice;
      return sum + (itemTotal * item.taxRate);
    }, 0);
  }

  calculateTotal(): number {
    return this.calculateSubtotal() + this.calculateTaxAmount();
  }

  onCancel(): void {
    this.cancel.emit();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.invoiceForm.controls).forEach(key => {
      this.invoiceForm.get(key)?.markAsDirty();
    });

    this.items.controls.forEach(itemGroup => {
      Object.keys(itemGroup).forEach(key => {
        itemGroup.get(key)?.markAsDirty();
      });
    });
  }

  // Getters para fácil acceso en el template
  get invoiceNumber() { return this.invoiceForm.get('invoiceNumber'); }
  get clientName() { return this.invoiceForm.get('clientName'); }
  get clientEmail() { return this.invoiceForm.get('clientEmail'); }
  get issueDate() { return this.invoiceForm.get('issueDate'); }
  get dueDate() { return this.invoiceForm.get('dueDate'); }
}
