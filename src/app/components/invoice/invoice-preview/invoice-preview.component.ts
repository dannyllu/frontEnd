import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

// Models
import { Invoice, InvoiceStatus } from '../../../services/invoice.service';
import {TableModule} from 'primeng/table';

@Component({
  selector: 'app-invoice-preview',
  templateUrl: './invoice-preview.component.html',
  styleUrls: ['./invoice-preview.component.scss'],
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule]
})
export class InvoicePreviewComponent {
  @Input() invoice: Invoice | null = null;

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

  getStatusClass(status: InvoiceStatus): string {
    const classes = {
      [InvoiceStatus.DRAFT]: 'status-draft',
      [InvoiceStatus.SENT]: 'status-sent',
      [InvoiceStatus.PAID]: 'status-paid',
      [InvoiceStatus.OVERDUE]: 'status-overdue',
      [InvoiceStatus.CANCELLED]: 'status-cancelled'
    };
    return classes[status] || 'status-draft';
  }

  printInvoice(): void {
    window.print();
  }

  downloadPdf(): void {
    // Lógica para descargar PDF
    console.log('Downloading PDF for invoice:', this.invoice?.invoiceNumber);
  }
}
