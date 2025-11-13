import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

// Importar desde el modelo
import {
  Customer,
  CustomerType,
  CustomerStatus,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerResponse,
  CustomerStats
} from '../models/customer.model';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private apiUrl = `${environment.apiUrl}/customer`;

  // BehaviorSubject para estado compartido
  private customersSubject = new BehaviorSubject<Customer[]>([]);
  public customers$ = this.customersSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Obtener todos los clientes con paginación
   */
  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(this.apiUrl);
  }

  /**
   * Obtener un cliente por ID
   */
  getCustomerById(id: string): Observable<Customer> {
    return this.http.get<Customer>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener cliente por código
   */
  getCustomerByCode(code: string): Observable<Customer> {
    return this.http.get<Customer>(`${this.apiUrl}/code/${code}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Buscar clientes por término
   */
  searchCustomers(term: string): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.apiUrl}/search/${term}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Crear nuevo cliente
   */
  createCustomer(customerData: CreateCustomerRequest): Observable<Customer> {
    return this.http.post<Customer>(this.apiUrl, customerData)
      .pipe(
        tap(newCustomer => {
          const currentCustomers = this.customersSubject.value;
          this.customersSubject.next([...currentCustomers, newCustomer]);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Actualizar cliente
   */
  updateCustomer(id: string, customerData: UpdateCustomerRequest): Observable<Customer> {
    return this.http.put<Customer>(`${this.apiUrl}/${id}`, customerData)
      .pipe(
        tap(updatedCustomer => {
          const currentCustomers = this.customersSubject.value;
          const index = currentCustomers.findIndex(c => c.id === id);
          if (index !== -1) {
            currentCustomers[index] = updatedCustomer;
            this.customersSubject.next([...currentCustomers]);
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Eliminar cliente
   */
  deleteCustomer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(
        tap(() => {
          const currentCustomers = this.customersSubject.value;
          const filteredCustomers = currentCustomers.filter(c => c.id !== id);
          this.customersSubject.next(filteredCustomers);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Cambiar estado del cliente
   */
  updateCustomerStatus(id: string, status: CustomerStatus): Observable<Customer> {
    return this.http.patch<Customer>(`${this.apiUrl}/${id}/status`, { status })
      .pipe(
        tap(updatedCustomer => {
          const currentCustomers = this.customersSubject.value;
          const index = currentCustomers.findIndex(c => c.id === id);
          if (index !== -1) {
            currentCustomers[index] = updatedCustomer;
            this.customersSubject.next([...currentCustomers]);
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Actualizar límite de crédito
   */
  updateCreditLimit(id: string, creditLimit: number): Observable<Customer> {
    return this.http.patch<Customer>(`${this.apiUrl}/${id}/credit-limit`, { creditLimit })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Actualizar saldo actual
   */
  updateCurrentBalance(id: string, balanceChange: number): Observable<Customer> {
    return this.http.patch<Customer>(`${this.apiUrl}/${id}/balance`, { balanceChange })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtener estadísticas de clientes
   */
  getCustomerStats(): Observable<CustomerStats> {
    return this.http.get<CustomerStats>(`${this.apiUrl}/stats`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Verificar si el código de cliente existe
   */
  checkCodeExists(code: string, excludeId?: string): Observable<{ exists: boolean }> {
    let params = new HttpParams().set('code', code);
    if (excludeId) {
      params = params.set('excludeId', excludeId);
    }

    return this.http.get<{ exists: boolean }>(`${this.apiUrl}/check-code`, { params })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Verificar si el taxId existe
   */
  checkTaxIdExists(taxId: string, excludeId?: string): Observable<{ exists: boolean }> {
    let params = new HttpParams().set('taxId', taxId);
    if (excludeId) {
      params = params.set('excludeId', excludeId);
    }

    return this.http.get<{ exists: boolean }>(`${this.apiUrl}/check-taxid`, { params })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Generar código de cliente automático
   */
  generateCustomerCode(type: CustomerType = CustomerType.INDIVIDUAL): Observable<{ code: string }> {
    const prefix = type === CustomerType.BUSINESS ? 'EMP' :
      type === CustomerType.GOVERNMENT ? 'GOV' : 'IND';

    return this.http.get<{ code: string }>(`${this.apiUrl}/generate-code`, {
      params: { prefix }
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Obtener clientes para dropdown (solo id, name, code)
   */
  getCustomersForDropdown(): Observable<{ id: string; name: string; code: string }[]> {
    return this.http.get<{ id: string; name: string; code: string }[]>(`${this.apiUrl}/dropdown`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Exportar clientes a CSV
   */
  exportCustomersToCsv(): Observable<Blob> {
    const headers = new HttpHeaders({
      'Accept': 'text/csv'
    });

    return this.http.get(`${this.apiUrl}/export/csv`, {
      headers,
      responseType: 'blob'
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Importar clientes desde CSV
   */
  importCustomersFromCsv(file: File): Observable<{ imported: number; errors: string[] }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<{ imported: number; errors: string[] }>(`${this.apiUrl}/import/csv`, formData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Validar datos del cliente
   */
  validateCustomerData(customerData: Partial<Customer>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!customerData.code || customerData.code.trim().length === 0) {
      errors.push('El código es requerido');
    }

    if (!customerData.name || customerData.name.trim().length === 0) {
      errors.push('El nombre es requerido');
    }

    if (customerData.email && !this.isValidEmail(customerData.email)) {
      errors.push('El formato del email es inválido');
    }

    if (customerData.creditLimit && customerData.creditLimit < 0) {
      errors.push('El límite de crédito no puede ser negativo');
    }

    if (customerData.paymentTerms && customerData.paymentTerms < 0) {
      errors.push('Los términos de pago no pueden ser negativos');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validar formato de email
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Obtener etiqueta para tipo de cliente
   */
  getCustomerTypeLabel(type: CustomerType): string {
    const labels = {
      [CustomerType.INDIVIDUAL]: 'Individual',
      [CustomerType.BUSINESS]: 'Empresa',
      [CustomerType.GOVERNMENT]: 'Gobierno'
    };
    return labels[type] || 'Desconocido';
  }

  /**
   * Obtener etiqueta para estado de cliente
   */
  getCustomerStatusLabel(status: CustomerStatus): string {
    const labels = {
      [CustomerStatus.ACTIVE]: 'Activo',
      [CustomerStatus.INACTIVE]: 'Inactivo',
      [CustomerStatus.SUSPENDED]: 'Suspendido'
    };
    return labels[status] || 'Desconocido';
  }

  /**
   * Obtener severidad para estado (usado en tags)
   */
  getCustomerStatusSeverity(status: CustomerStatus): "success" | "secondary" | "info" | "warn" | "danger" | null {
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
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || 'Solicitud inválida';
          break;
        case 404:
          errorMessage = 'Cliente no encontrado';
          break;
        case 409:
          errorMessage = error.error?.message || 'El cliente ya existe';
          break;
        case 500:
          errorMessage = 'Error interno del servidor';
          break;
        default:
          errorMessage = `Error: ${error.status} - ${error.message}`;
      }
    }

    console.error('CustomerService error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
