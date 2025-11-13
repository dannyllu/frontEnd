import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
// @ts-ignore
import { Product } from '../../../models/product.model';
// @ts-ignore
import { ProductService } from '../../../services/product.service';
import {Toolbar} from 'primeng/toolbar';
import {ButtonDirective} from 'primeng/button';
import {TableModule} from 'primeng/table';
import {CurrencyPipe, DecimalPipe} from '@angular/common';
import {Tag} from 'primeng/tag';
import {Dialog} from 'primeng/dialog';
import {ProductFormComponent} from '../product-form/product-form.component';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  imports: [
    Toolbar,
    ButtonDirective,
    TableModule,
    CurrencyPipe,
    Tag,
    DecimalPipe,
    Dialog,
    ProductFormComponent
  ],
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  loading = false;
  productDialog = false;
  selectedProduct: Product | null = null;

  constructor(
    private productService: ProductService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.getProducts().subscribe({
      next: (products: Product[]) => {
        this.products = products;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error cargando productos'
        });
        this.loading = false;
      }
    });
  }

  openNew(): void {
    this.selectedProduct = null;
    this.productDialog = true;
  }

  editProduct(product: Product): void {
    this.selectedProduct = { ...product };
    this.productDialog = true;
  }

  deleteProduct(product: Product): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el producto ${product.name}?`,
      header: 'Confirmar',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.productService.deleteProduct(product.id!).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Producto eliminado'
            });
            this.loadProducts();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Error eliminando producto'
            });
          }
        });
      }
    });
  }

  updateStock(product: Product, change: number): void {
    const newStock = (product.stock || 0) + change;
    this.productService.updateStock(product.id!, change).subscribe({
      next: () => {
        product.stock = newStock;
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Stock actualizado'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error actualizando stock'
        });
      }
    });
  }

  onProductSaved(): void {
    this.productDialog = false;
    this.loadProducts();
  }
}
