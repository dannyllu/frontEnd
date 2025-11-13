export interface Invoice {
  id: number;
  invoiceNumber: string;
  issueDate: string; // o Date
  dueDate: string; // o Date
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  status: string; // 'pending', 'paid', 'cancelled'
  items: InvoiceItem[];
}

export interface InvoiceItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}
