export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';

export type ProductCategory = 
  | 'POSHAK_DRESS'       // Laddu Gopal & Deity Poshak
  | 'MUKUT_PAGDI'        // Mukut, Pagdi, Morpankh & Chandrika
  | 'SHRINGAR_JEWELRY'   // Bansuri, Mala, Kundal, Payal & Tilak
  | 'POOJA_SAMAGRI'      // Dhoop, Agarbatti, Roli, Chandan, Ittar, Kapoor
  | 'MURTI_IDOLS'        // Brass & Ashta Dhatu Idols
  | 'JHULA_SINGHASAN'    // Singhasan, Jhula, Bedding & Mattress
  | 'BARTAN_AARTI'       // Brass Aarti Thali, Ghanti, Diya & Shankh
  | 'CHUNRI_ASAN'        // Chunri, Pata, Flag & Pooja Asan
  | 'HAWAN_SAMAGRI'      // Hawan Samagri, Moli Kalanwa, Janeyu
  | 'OTHER';             // Other Devotional & Decorative items

export type UnitType = 'pcs' | 'kg' | 'gm' | 'ltr' | 'ml' | 'pkt' | 'box' | 'dozen' | 'set' | 'pair' | 'meter';

export interface Product {
  id: string;
  name: string;
  hindiName?: string;
  category: ProductCategory;
  sku: string;
  barcode?: string;
  costPrice: number;       // Kharid Mulya
  sellingPrice: number;    // Bikri Mulya / Rate
  mrp: number;             // Maximum Retail Price
  stockQty: number;        // Maujuda Stock
  minStockAlert: number;   // Kam Stock Suchna
  unit: UnitType;
  gstRate: number;         // 0, 5, 12, 18, 28
  hsnCode?: string;
  expiryDate?: string;
  isActive: boolean;
  lastUpdated?: string;
}

export interface CartItem {
  id: string;              // unique cart item id
  productId: string;
  name: string;
  hindiName?: string;
  unit: UnitType;
  unitPrice: number;       // editable rate for the bill
  mrp: number;
  costPrice: number;
  quantity: number;
  discountPercent: number; // item level discount
  gstRate: number;
  isCustom?: boolean;      // one-off custom item added at counter
}

export type PaymentMode = 'CASH' | 'UPI' | 'CARD' | 'UDHAAR' | 'SPLIT';

export interface PaymentBreakdown {
  cash: number;
  upi: number;
  card: number;
  udhaar: number;
}

export interface InvoiceItem {
  productId: string;
  name: string;
  unit: UnitType;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  mrp: number;
  discountPercent: number;
  gstRate: number;
  gstAmount: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  items: InvoiceItem[];
  subtotal: number;
  totalDiscount: number;
  totalTax: number;
  roundOff: number;
  grandTotal: number;
  totalCost: number;       // for profit calculation
  netProfit: number;
  paymentMode: PaymentMode;
  paymentBreakdown: PaymentBreakdown;
  cashReceived?: number;
  changeReturned?: number;
  status: 'PAID' | 'PARTIAL' | 'UNPAID' | 'CANCELLED';
  notes?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalUdhaar: number;     // Pending balance
  creditLimit: number;
  createdAt: string;
  lastTransactionDate?: string;
}

export type KhataType = 'CREDIT_GIVEN' | 'PAYMENT_RECEIVED'; // Udhaar Diya | Jama Kiya

export interface KhataTransaction {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  type: KhataType;
  amount: number;
  date: string;
  paymentMode?: 'CASH' | 'UPI' | 'BANK';
  invoiceId?: string;
  note?: string;
  createdAt: string;
}

export type ExpenseCategory = 
  | 'RENT' 
  | 'ELECTRICITY' 
  | 'SALARY' 
  | 'TEA_SNACKS' 
  | 'TRANSPORT' 
  | 'MAINTENANCE' 
  | 'PACKAGING' 
  | 'PURCHASE' 
  | 'OTHER';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  paymentMode: 'CASH' | 'UPI' | 'BANK';
  date: string;
  note?: string;
  receiptNumber?: string;
  paidTo?: string;
}

export interface DailyGalla {
  date: string;              // YYYY-MM-DD
  openingCash: number;       // Shuruati Galla
  cashSales: number;         // Aaj ki cash bikri
  cashUdhaarCollected: number; // Aaj udhaar vasooli cash me
  cashExpenses: number;      // Aaj cash kharche
  cashWithdrawn: number;     // Malik dwara nikala paisa
  expectedClosingCash: number;
  actualClosingCash?: number;
  difference?: number;       // Kam ya Jyada
  isClosed: boolean;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  gstNumber?: string;
  address?: string;
  balanceDue: number;        // Payable to supplier
  notes?: string;
}

export interface ShopProfile {
  name: string;
  tagline: string;
  ownerName: string;
  phone: string;
  altPhone?: string;
  email?: string;
  address: string;
  gstNumber?: string;
  upiId: string;
  qrCodeNote?: string;
  currencySymbol: string;
  receiptFooter: string;
  enableGst: boolean;
  enableBarcodeScanner: boolean;
  lowStockThresholdDefault: number;
}

export type StockLogType = 'ADD' | 'SUBTRACT' | 'SET' | 'SALE' | 'INITIAL' | 'BULK_UPDATE' | 'CATEGORY_CHANGE';

export interface StockLog {
  id: string;
  productId: string;
  productName: string;
  type: StockLogType;
  quantityChange: number; // e.g. +10, -2
  previousStock: number;
  newStock: number;
  reason: string;
  timestamp: string; // ISO date-time string
  notes?: string;
}

export interface HeldCart {
  id: string;
  name: string;
  customerName?: string;
  customerPhone?: string;
  items: CartItem[];
  savedAt: string;
}
