export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface Invoice {
  id: string;
  date: string;
  dueDate: string;
  currency: string;
  taxRate: number;
  
  senderName: string;
  senderEmail: string;
  senderAddress: string;
  
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  
  items: InvoiceItem[];
  notes: string;
  paymentLink?: string;
}

export const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'JPY', symbol: '¥' },
  { code: 'CAD', symbol: 'CA$' },
];