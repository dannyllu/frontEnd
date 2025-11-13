export interface Customer {
  id?: string;
  code: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  doc_number?:string;
  country?: string;
  taxId?: string; // RUC/Cédula
  customerType: CustomerType;
  status: CustomerStatus;
  creditLimit?: number;
  currentBalance?: number;
  paymentTerms?: number; // Días de crédito
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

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

export interface CreateCustomerRequest {
  code: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  taxId?: string;
  customerType: CustomerType;
  creditLimit?: number;
  paymentTerms?: number;
  notes?: string;
}

export interface UpdateCustomerRequest {
  code?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  taxId?: string;
  customerType?: CustomerType;
  creditLimit?: number;
  paymentTerms?: number;
  status?: CustomerStatus;
  notes?: string;
}

export interface CustomerResponse {
  length: number;
  data: Customer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CustomerStats {
  total: number;
  active: number;
  inactive: number;
  business: number;
  individual: number;
  totalCreditLimit: number;
  averageBalance: number;
}
