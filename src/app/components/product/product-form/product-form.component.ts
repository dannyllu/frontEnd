import { Component, Input, Output, EventEmitter, OnChanges, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Product } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';
import {InputText} from 'primeng/inputtext';
import {Textarea} from 'primeng/textarea';
import {InputNumber} from 'primeng/inputnumber';
import {Checkbox} from 'primeng/checkbox';
import {CurrencyPipe} from '@angular/common';
import {ButtonDirective} from 'primeng/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  imports: [
    ReactiveFormsModule,
    InputText,
    Textarea,
    InputNumber,
    Checkbox,
    CurrencyPipe,
    ButtonDirective
  ],
  styleUrls: ['./product-form.component.scss']
})
export class ProductFormComponent implements OnChanges {
  @Input() product: Product | null = null;
  @Output() save = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  productForm: FormGroup;
  loading = false;
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private messageService: MessageService
  ) {
    this.productForm = this.createForm();
  }
  ngOnInit(): void {
    this.initForm();
  }
  initForm(): void {
    this.productForm = this.fb.group({
      name: [this.product?.name || '', [Validators.required]],
      description: [this.product?.description || ''],
      price: [this.product?.price || 0, [Validators.required, Validators.min(0.01)]],
      stock: [this.product?.stock || 0, [Validators.min(0)]],
      taxRate: [this.product?.taxRate || 0.16, [Validators.required, Validators.min(0), Validators.max(1)]],
      code: [this.product?.code || '', [Validators.required, Validators.minLength(3)]],
    });
  }
  ngOnChanges(): void {
    if (this.product) {
      this.productForm.patchValue(this.product);
    } else {
      this.productForm.reset({
        price: 0,
        taxRate: 0.16,
        stock: 0,
        active: true
      });
    }
  }

  createForm(): FormGroup {
    return this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      price: [0, [Validators.required, Validators.min(0.01)]],
      taxRate: [0.16, [Validators.required, Validators.min(0), Validators.max(1)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      active: [true]
    });
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.productForm.valid) {
      this.loading = true;

      const productData: Product = {
        ...this.productForm.value,
        id: this.product?.id
      };

      const request = this.product?.id
        ? this.productService.updateProduct(this.product.id, productData)
        : this.productService.createProduct(productData);

      request.subscribe({
        next: () => {
          this.loading = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `Producto ${this.product?.id ? 'actualizado' : 'creado'} correctamente`
          });
          this.save.emit();
        },
        error: (error) => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.error || `Error ${this.product?.id ? 'actualizando' : 'creando'} producto`
          });
        }
      });
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Por favor complete todos los campos requeridos correctamente'
      });
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  // Helper para mostrar errores de validación
  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (field?.errors && (field.touched || this.submitted)) {
      if (field.errors['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors['minlength']) {
        return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors['min']) {
        return `El valor mínimo es ${field.errors['min'].min}`;
      }
      if (field.errors['max']) {
        return `El valor máximo es ${field.errors['max'].max}`;
      }
    }
    return '';
  }
}
