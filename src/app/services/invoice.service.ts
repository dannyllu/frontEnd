import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

// Models
export interface Invoice {
  id?: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  issueDate: Date;
  dueDate: Date;
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  status: InvoiceStatus;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface InvoiceItem {
  id?: string;
  productId: string;
  productCode: string;
  productName: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  total: number;
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled'
}

export interface CreateInvoiceRequest {
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  issueDate: string;
  dueDate: string;
  items: CreateInvoiceItemRequest[];
  notes?: string;
}

export interface CreateInvoiceItemRequest {
  productId: string;
  quantity: number;
}

export interface UpdateInvoiceRequest {
  clientName?: string;
  clientEmail?: string;
  clientAddress?: string;
  dueDate?: string;
  items?: CreateInvoiceItemRequest[];
  notes?: string;
  status?: InvoiceStatus;
}

export interface InvoiceResponse {
  data: Invoice[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private apiUrl = 'http://localhost:8080/api/invoices'; // Ajusta según tu API

  constructor(private http: HttpClient) {}

  /**
   * Obtener todas las facturas con paginación
   */
  getInvoices(): Observable<InvoiceResponse> {
    let params = new HttpParams()

    return this.http.get<InvoiceResponse>(this.apiUrl, { params })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener una factura por ID
   */
  getInvoiceById(id: string): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener factura por número
   */
  getInvoiceByNumber(invoiceNumber: string): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.apiUrl}/number/${invoiceNumber}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Crear nueva factura
   */
  createInvoice(invoiceData: CreateInvoiceRequest): Observable<Invoice> {
    return this.http.post<Invoice>(this.apiUrl, invoiceData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Actualizar factura
   */
  updateInvoice(id: string, invoiceData: UpdateInvoiceRequest): Observable<Invoice> {
    return this.http.put<Invoice>(`${this.apiUrl}/${id}`, invoiceData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Eliminar factura
   */
  deleteInvoice(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Cambiar estado de factura
   */
  updateInvoiceStatus(id: string, status: InvoiceStatus): Observable<Invoice> {
    return this.http.patch<Invoice>(`${this.apiUrl}/${id}/status`, { status })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Enviar factura por email
   */
  sendInvoiceByEmail(id: string, email?: string): Observable<void> {
    const payload = email ? { email } : {};
    return this.http.post<void>(`${this.apiUrl}/${id}/send`, payload)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Descargar PDF de factura
   */
  downloadInvoicePdf(id: string): Observable<Blob> {
    const headers = new HttpHeaders({
      'Accept': 'application/pdf'
    });

    return this.http.get(`${this.apiUrl}/${id}/pdf`, {
      headers,
      responseType: 'blob'
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Generar número de factura automático
   */
  generateInvoiceNumber(): Observable<{ invoiceNumber: string }> {
    return this.http.get<{ invoiceNumber: string }>(`${this.apiUrl}/generate-number`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener estadísticas de facturas
   */
  getInvoiceStats(): Observable<{
    total: number;
    paid: number;
    overdue: number;
    draft: number;
    totalAmount: number;
  }> {
    return this.http.get<{
      total: number;
      paid: number;
      overdue: number;
      draft: number;
      totalAmount: number;
    }>(`${this.apiUrl}/stats`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Calcular totales de la factura
   */
  calculateInvoiceTotals(items: InvoiceItem[]): { subtotal: number; taxAmount: number; total: number } {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const taxAmount = items.reduce((sum, item) => {
      const itemTotal = item.quantity * item.unitPrice;
      return sum + (itemTotal * item.taxRate);
    }, 0);
    const total = subtotal + taxAmount;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      taxAmount: Number(taxAmount.toFixed(2)),
      total: Number(total.toFixed(2))
    };
  }

  /**
   * Manejo de errores
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'Ocurrió un error inesperado';

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      if (error.status === 404) {
        errorMessage = 'Recurso no encontrado';
      } else if (error.status === 400) {
        errorMessage = error.error?.message || 'Solicitud inválida';
      } else if (error.status === 500) {
        errorMessage = 'Error interno del servidor';
      } else {
        errorMessage = `Error: ${error.status} - ${error.message}`;
      }
    }

    console.error('InvoiceService error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
