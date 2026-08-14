import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Language,
  ThemeMode,
  Product,
  CartItem,
  Customer,
  KhataTransaction,
  Invoice,
  Expense,
  DailyGalla,
  Supplier,
  ShopProfile,
  HeldCart,
  PaymentMode,
  PaymentBreakdown,
  InvoiceItem,
  StockLog,
  ProductCategory
} from '../types';
import {
  initialProducts,
  initialCustomers,
  initialKhataTransactions,
  initialInvoices,
  initialExpenses,
  initialDailyGalla,
  initialSuppliers,
  initialShopProfile,
  initialStockLogs
} from '../data/mockData';
import { translations } from '../data/translations';

interface ShopContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  t: typeof translations.en;
  activeTab: 'pos' | 'inventory' | 'khata' | 'invoices' | 'expenses' | 'reports' | 'settings';
  setActiveTab: (tab: 'pos' | 'inventory' | 'khata' | 'invoices' | 'expenses' | 'reports' | 'settings') => void;

  // Products & Inventory
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  bulkAddProducts: (newProducts: Array<Omit<Product, 'id'>>) => number;
  updateProduct: (id: string, product: Partial<Product>, changeReason?: string) => void;
  updateProductMinStockAlert: (id: string, threshold: number) => void;
  deleteProduct: (id: string) => void;
  quickAdjustStock: (id: string, qtyDelta: number, reason?: string) => void;
  bulkUpdateProductsStock: (productIds: string[], qtyDelta: number, isSetFixed?: boolean, reason?: string) => void;
  bulkUpdateProductsCategory: (productIds: string[], newCategory: ProductCategory) => void;
  bulkDeleteProducts: (productIds: string[]) => void;
  loadDemoPreset: () => void;

  // Stock History Logs
  stockLogs: StockLog[];
  addStockLog: (log: Omit<StockLog, 'id' | 'timestamp'> & { timestamp?: string }) => void;
  getProductStockLogs: (productId: string) => StockLog[];

  // POS Cart State
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartItemQty: (cartItemId: string, qty: number) => void;
  updateCartItemPrice: (cartItemId: string, price: number) => void;
  updateCartItemDiscount: (cartItemId: string, discountPercent: number) => void;
  addCustomItem: (item: { name: string; price: number; costPrice: number; qty: number; unit: any }) => void;
  clearCart: () => void;
  
  // Held Carts (Park Bill)
  heldCarts: HeldCart[];
  holdCurrentCart: (note?: string, customerName?: string, customerPhone?: string) => void;
  restoreHeldCart: (heldCartId: string) => void;
  deleteHeldCart: (heldCartId: string) => void;

  // Active Cart Calculations
  cartSubtotal: number;
  cartDiscountTotal: number;
  cartTaxTotal: number;
  cartGrandTotal: number;
  cartTotalCost: number;

  // Checkout & Invoices
  invoices: Invoice[];
  createInvoice: (params: {
    customerId?: string;
    customerName: string;
    customerPhone?: string;
    paymentMode: PaymentMode;
    paymentBreakdown: PaymentBreakdown;
    cashReceived?: number;
    changeReturned?: number;
    notes?: string;
  }) => Invoice;
  cancelInvoice: (invoiceId: string) => void;
  selectedInvoiceForModal: Invoice | null;
  setSelectedInvoiceForModal: (inv: Invoice | null) => void;

  // Customers & Khata
  customers: Customer[];
  addCustomer: (cust: Omit<Customer, 'id' | 'totalUdhaar' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, cust: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  khataTransactions: KhataTransaction[];
  addKhataCredit: (customerId: string, amount: number, note: string, invoiceId?: string) => void;
  addKhataPayment: (customerId: string, amount: number, paymentMode: 'CASH' | 'UPI' | 'BANK', note?: string) => void;

  // Expenses & Galla
  expenses: Expense[];
  addExpense: (exp: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  dailyGalla: DailyGalla;
  updateDailyGallaOpening: (amount: number) => void;
  updateDailyGallaActualCash: (amount: number) => void;
  closeDayGalla: (actualCounted: number, notes?: string) => void;

  // Suppliers & Profile
  suppliers: Supplier[];
  shopProfile: ShopProfile;
  updateShopProfile: (profile: Partial<ShopProfile>) => void;

  // Aggregated Stats
  todayStats: {
    totalSales: number;
    totalProfit: number;
    cashSales: number;
    upiSales: number;
    cardSales: number;
    udhaarSales: number;
    billsCount: number;
    todayExpenses: number;
  };
  totalUdhaarBalance: number;
  lowStockProducts: Product[];
  formatCurrency: (amount: number) => string;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_PREFIX = 'dukaan_mgr_v2_';

function getStoredItem<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + key);
    if (!item) return fallback;
    const parsed = JSON.parse(item);
    // If shopProfile was cached with old default name or grocery keywords, migrate
    if (key === 'profile' && parsed && typeof parsed === 'object') {
      if (!parsed.name || parsed.name.includes('श्री गणेश') || parsed.name.includes('Shree Ganesh') || parsed.tagline?.includes('किराना')) {
        return fallback;
      }
    }
    // If products array was cached with grocery items, migrate
    if (key === 'products' && Array.isArray(parsed)) {
      const hasGrocery = parsed.some((p: any) => 
        p.category === 'GROCERY' || 
        p.category === 'SNACKS_BEVERAGES' || 
        p.category === 'DAIRY_BAKERY' ||
        (p.name && (p.name.toLowerCase().includes('atta') || p.name.toLowerCase().includes('parle') || p.name.toLowerCase().includes('tea gold')))
      );
      if (hasGrocery) return fallback;
    }
    // If invoices array was cached with grocery items, migrate
    if (key === 'invoices' && Array.isArray(parsed)) {
      const hasGroceryInvoice = parsed.some((inv: any) => 
        inv.items?.some((i: any) => i.name?.toLowerCase().includes('atta') || i.name?.toLowerCase().includes('oil 1l') || i.name?.toLowerCase().includes('maggi'))
      );
      if (hasGroceryInvoice) return fallback;
    }
    // If suppliers array was cached with grocery suppliers, migrate
    if (key === 'suppliers' && Array.isArray(parsed)) {
      const hasGrocerySup = parsed.some((s: any) => s.name?.includes('महावीर') || s.name?.includes('अमुल') || s.name?.includes('Amul'));
      if (hasGrocerySup) return fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation, Theme & Language
  const [language, setLanguageState] = useState<Language>(() => getStoredItem<Language>('lang', 'hi'));
  const [theme, setThemeState] = useState<ThemeMode>(() => getStoredItem<ThemeMode>('theme', 'light'));
  const [activeTab, setActiveTab] = useState<'pos' | 'inventory' | 'khata' | 'invoices' | 'expenses' | 'reports' | 'settings'>('pos');

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'theme', JSON.stringify(newTheme));
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
  };

  // Synchronize dark class & theme attributes to html and body elements
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      document.body.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      document.body.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  // Core Data
  const [products, setProducts] = useState<Product[]>(() => getStoredItem<Product[]>('products', initialProducts));
  const [customers, setCustomers] = useState<Customer[]>(() => getStoredItem<Customer[]>('customers', initialCustomers));
  const [khataTransactions, setKhataTransactions] = useState<KhataTransaction[]>(() => getStoredItem<KhataTransaction[]>('khata', initialKhataTransactions));
  const [invoices, setInvoices] = useState<Invoice[]>(() => getStoredItem<Invoice[]>('invoices', initialInvoices));
  const [expenses, setExpenses] = useState<Expense[]>(() => getStoredItem<Expense[]>('expenses', initialExpenses));
  const [dailyGalla, setDailyGalla] = useState<DailyGalla>(() => getStoredItem<DailyGalla>('galla', initialDailyGalla));
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => getStoredItem<Supplier[]>('suppliers', initialSuppliers));
  const [shopProfile, setShopProfile] = useState<ShopProfile>(() => getStoredItem<ShopProfile>('profile', initialShopProfile));
  const [stockLogs, setStockLogs] = useState<StockLog[]>(() => getStoredItem<StockLog[]>('stock_logs', initialStockLogs));

  // Active Cart State
  const [cart, setCart] = useState<CartItem[]>(() => getStoredItem<CartItem[]>('active_cart', []));
  const [heldCarts, setHeldCarts] = useState<HeldCart[]>(() => getStoredItem<HeldCart[]>('held_carts', []));

  // Modals & Active Selections
  const [selectedInvoiceForModal, setSelectedInvoiceForModal] = useState<Invoice | null>(null);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'lang', JSON.stringify(language));
  }, [language]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'products', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'customers', JSON.stringify(customers));
  }, [customers]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'khata', JSON.stringify(khataTransactions));
  }, [khataTransactions]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'invoices', JSON.stringify(invoices));
  }, [invoices]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'expenses', JSON.stringify(expenses));
  }, [expenses]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'galla', JSON.stringify(dailyGalla));
  }, [dailyGalla]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'suppliers', JSON.stringify(suppliers));
  }, [suppliers]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'profile', JSON.stringify(shopProfile));
  }, [shopProfile]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'stock_logs', JSON.stringify(stockLogs));
  }, [stockLogs]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'active_cart', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'held_carts', JSON.stringify(heldCarts));
  }, [heldCarts]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = translations[language];

  const formatCurrency = (amount: number) => {
    const symbol = shopProfile.currencySymbol || '₹';
    return `${symbol}${Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  };

  // Cart Operations
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.productId === product.id);
      if (existingIndex > -1) {
        const next = [...prev];
        const item = next[existingIndex];
        next[existingIndex] = {
          ...item,
          quantity: item.quantity + quantity,
        };
        return next;
      } else {
        const newItem: CartItem = {
          id: 'cart-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          productId: product.id,
          name: product.name,
          hindiName: product.hindiName,
          unit: product.unit,
          unitPrice: product.sellingPrice,
          mrp: product.mrp,
          costPrice: product.costPrice,
          quantity: quantity,
          discountPercent: 0,
          gstRate: product.gstRate || 0,
        };
        return [...prev, newItem];
      }
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const updateCartItemQty = (cartItemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity: qty } : item))
    );
  };

  const updateCartItemPrice = (cartItemId: string, price: number) => {
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, unitPrice: Math.max(0, price) } : item))
    );
  };

  const updateCartItemDiscount = (cartItemId: string, discountPercent: number) => {
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, discountPercent: Math.max(0, Math.min(100, discountPercent)) } : item))
    );
  };

  const addCustomItem = (item: { name: string; price: number; costPrice: number; qty: number; unit: any }) => {
    const newItem: CartItem = {
      id: 'cart-custom-' + Date.now(),
      productId: 'custom-' + Date.now(),
      name: item.name,
      unit: item.unit,
      unitPrice: item.price,
      mrp: item.price,
      costPrice: item.costPrice || item.price * 0.8,
      quantity: item.qty || 1,
      discountPercent: 0,
      gstRate: 0,
      isCustom: true,
    };
    setCart((prev) => [...prev, newItem]);
  };

  const clearCart = () => {
    setCart([]);
  };

  // Hold Carts (Park Bill)
  const holdCurrentCart = (note?: string, customerName?: string, customerPhone?: string) => {
    if (cart.length === 0) return;
    const newHeld: HeldCart = {
      id: 'held-' + Date.now(),
      name: note || `Bill #${heldCarts.length + 1} (${cart.length} items)`,
      customerName,
      customerPhone,
      items: [...cart],
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setHeldCarts((prev) => [newHeld, ...prev]);
    setCart([]);
  };

  const restoreHeldCart = (heldCartId: string) => {
    const held = heldCarts.find((h) => h.id === heldCartId);
    if (!held) return;
    setCart(held.items);
    setHeldCarts((prev) => prev.filter((h) => h.id !== heldCartId));
  };

  const deleteHeldCart = (heldCartId: string) => {
    setHeldCarts((prev) => prev.filter((h) => h.id !== heldCartId));
  };

  // Active Cart Calculations
  const { cartSubtotal, cartDiscountTotal, cartTaxTotal, cartGrandTotal, cartTotalCost } = useMemo(() => {
    let subtotal = 0;
    let discountTotal = 0;
    let taxTotal = 0;
    let totalCost = 0;

    cart.forEach((item) => {
      const gross = item.unitPrice * item.quantity;
      const discount = (gross * item.discountPercent) / 100;
      const net = gross - discount;
      const tax = shopProfile.enableGst ? (net * (item.gstRate || 0)) / 100 : 0;
      const itemCost = item.costPrice * item.quantity;

      subtotal += gross;
      discountTotal += discount;
      taxTotal += tax;
      totalCost += itemCost;
    });

    const grand = Math.round(subtotal - discountTotal + taxTotal);
    return {
      cartSubtotal: subtotal,
      cartDiscountTotal: discountTotal,
      cartTaxTotal: taxTotal,
      cartGrandTotal: grand,
      cartTotalCost: totalCost,
    };
  }, [cart, shopProfile.enableGst]);

  // Stock History Logs Helper
  const addStockLog = (logData: Omit<StockLog, 'id' | 'timestamp'> & { timestamp?: string }) => {
    const newLog: StockLog = {
      ...logData,
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: logData.timestamp || new Date().toISOString(),
    };
    setStockLogs((prev) => [newLog, ...prev]);
  };

  const getProductStockLogs = (productId: string): StockLog[] => {
    return stockLogs.filter((log) => log.productId === productId);
  };

  // Product Operations
  const addProduct = (prodData: Omit<Product, 'id'>) => {
    const newId = 'prod-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const newProd: Product = {
      ...prodData,
      id: newId,
      isActive: true,
      lastUpdated: now,
    };
    setProducts((prev) => [newProd, ...prev]);

    // Log initial stock
    addStockLog({
      productId: newId,
      productName: newProd.name,
      type: 'INITIAL',
      quantityChange: newProd.stockQty,
      previousStock: 0,
      newStock: newProd.stockQty,
      reason: 'Initial product stock registered',
      notes: `Opening inventory: ${newProd.stockQty} ${newProd.unit}`,
      timestamp: now,
    });
  };

  const bulkAddProducts = (newItems: Array<Omit<Product, 'id'>>): number => {
    if (!newItems || newItems.length === 0) return 0;
    const now = new Date().toISOString();
    const created: Product[] = newItems.map((item, index) => ({
      ...item,
      id: `prod-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 6)}`,
      isActive: true,
      lastUpdated: now,
    }));

    setProducts((prev) => [...created, ...prev]);

    // Log initial entries
    const batchLogs: StockLog[] = created.map((p) => ({
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      productId: p.id,
      productName: p.name,
      type: 'INITIAL',
      quantityChange: p.stockQty,
      previousStock: 0,
      newStock: p.stockQty,
      reason: 'Bulk import registration',
      timestamp: now,
    }));
    setStockLogs((prev) => [...batchLogs, ...prev]);

    return created.length;
  };

  const updateProduct = (id: string, prodData: Partial<Product>, changeReason?: string) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...prodData, lastUpdated: now };
          // If stock quantity changed, log it
          if (prodData.stockQty !== undefined && prodData.stockQty !== p.stockQty) {
            const diff = prodData.stockQty - p.stockQty;
            addStockLog({
              productId: id,
              productName: updated.name,
              type: diff > 0 ? 'ADD' : 'SUBTRACT',
              quantityChange: diff,
              previousStock: p.stockQty,
              newStock: prodData.stockQty,
              reason: changeReason || (diff > 0 ? `Stock increased by +${diff} ${p.unit}` : `Stock reduced by ${diff} ${p.unit}`),
              timestamp: now,
            });
          }
          // If category changed, log it
          if (prodData.category !== undefined && prodData.category !== p.category) {
            addStockLog({
              productId: id,
              productName: updated.name,
              type: 'CATEGORY_CHANGE',
              quantityChange: 0,
              previousStock: p.stockQty,
              newStock: prodData.stockQty !== undefined ? prodData.stockQty : p.stockQty,
              reason: `Category changed from ${p.category} to ${prodData.category}`,
              timestamp: now,
            });
          }
          return updated;
        }
        return p;
      })
    );
  };

  const updateProductMinStockAlert = (id: string, threshold: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, minStockAlert: Math.max(0, threshold), lastUpdated: new Date().toISOString() } : p))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const quickAdjustStock = (id: string, qtyDelta: number, reason?: string) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const newQty = Math.max(0, p.stockQty + qtyDelta);
          const actualChange = newQty - p.stockQty;
          addStockLog({
            productId: id,
            productName: p.name,
            type: qtyDelta >= 0 ? 'ADD' : 'SUBTRACT',
            quantityChange: actualChange,
            previousStock: p.stockQty,
            newStock: newQty,
            reason: reason || (qtyDelta >= 0 ? `Quick restock (+${qtyDelta} ${p.unit})` : `Quick stock adjustment (${qtyDelta} ${p.unit})`),
            timestamp: now,
          });
          return { ...p, stockQty: newQty, lastUpdated: now };
        }
        return p;
      })
    );
  };

  // Batch / Bulk Actions on Inventory
  const bulkUpdateProductsStock = (productIds: string[], qtyDelta: number, isSetFixed = false, reason?: string) => {
    if (productIds.length === 0) return;
    const idSet = new Set(productIds);
    const now = new Date().toISOString();
    const newLogs: StockLog[] = [];

    setProducts((prev) =>
      prev.map((p) => {
        if (idSet.has(p.id)) {
          const newQty = isSetFixed ? Math.max(0, qtyDelta) : Math.max(0, p.stockQty + qtyDelta);
          const diff = newQty - p.stockQty;
          newLogs.push({
            id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
            productId: p.id,
            productName: p.name,
            type: 'BULK_UPDATE',
            quantityChange: diff,
            previousStock: p.stockQty,
            newStock: newQty,
            reason: reason || (isSetFixed ? `Batch set fixed stock to ${newQty} ${p.unit}` : `Batch stock adjustment (${diff >= 0 ? '+' : ''}${diff} ${p.unit})`),
            timestamp: now,
          });
          return { ...p, stockQty: newQty, lastUpdated: now };
        }
        return p;
      })
    );

    if (newLogs.length > 0) {
      setStockLogs((prev) => [...newLogs, ...prev]);
    }
  };

  const bulkUpdateProductsCategory = (productIds: string[], newCategory: ProductCategory) => {
    if (productIds.length === 0) return;
    const idSet = new Set(productIds);
    const now = new Date().toISOString();
    const newLogs: StockLog[] = [];

    setProducts((prev) =>
      prev.map((p) => {
        if (idSet.has(p.id)) {
          newLogs.push({
            id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
            productId: p.id,
            productName: p.name,
            type: 'CATEGORY_CHANGE',
            quantityChange: 0,
            previousStock: p.stockQty,
            newStock: p.stockQty,
            reason: `Batch moved category from ${p.category} to ${newCategory}`,
            timestamp: now,
          });
          return { ...p, category: newCategory, lastUpdated: now };
        }
        return p;
      })
    );

    if (newLogs.length > 0) {
      setStockLogs((prev) => [...newLogs, ...prev]);
    }
  };

  const bulkDeleteProducts = (productIds: string[]) => {
    if (productIds.length === 0) return;
    const idSet = new Set(productIds);
    setProducts((prev) => prev.filter((p) => !idSet.has(p.id)));
  };

  const loadDemoPreset = () => {
    setProducts(initialProducts);
    setCustomers(initialCustomers);
    setKhataTransactions(initialKhataTransactions);
    setInvoices(initialInvoices);
    setExpenses(initialExpenses);
    setShopProfile(initialShopProfile);
    setDailyGalla(initialDailyGalla);
    setSuppliers(initialSuppliers);
    setStockLogs(initialStockLogs);
  };

  // Customers & Khata
  const addCustomer = (custData: Omit<Customer, 'id' | 'totalUdhaar' | 'createdAt'>): Customer => {
    const newCustomer: Customer = {
      ...custData,
      id: 'cust-' + Date.now(),
      totalUdhaar: 0,
      createdAt: new Date().toISOString().split('T')[0],
      lastTransactionDate: new Date().toISOString().split('T')[0],
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  };

  const updateCustomer = (id: string, custData: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...custData } : c)));
  };

  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const addKhataCredit = (customerId: string, amount: number, note: string, invoiceId?: string) => {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer || amount <= 0) return;

    const newTx: KhataTransaction = {
      id: 'kht-' + Date.now(),
      customerId,
      customerName: customer.name,
      customerPhone: customer.phone,
      type: 'CREDIT_GIVEN',
      amount,
      date: new Date().toISOString().split('T')[0],
      note,
      invoiceId,
      createdAt: new Date().toISOString(),
    };

    setKhataTransactions((prev) => [newTx, ...prev]);
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              totalUdhaar: c.totalUdhaar + amount,
              lastTransactionDate: new Date().toISOString().split('T')[0],
            }
          : c
      )
    );
  };

  const addKhataPayment = (
    customerId: string,
    amount: number,
    paymentMode: 'CASH' | 'UPI' | 'BANK',
    note?: string
  ) => {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer || amount <= 0) return;

    const newTx: KhataTransaction = {
      id: 'kht-' + Date.now(),
      customerId,
      customerName: customer.name,
      customerPhone: customer.phone,
      type: 'PAYMENT_RECEIVED',
      amount,
      paymentMode,
      date: new Date().toISOString().split('T')[0],
      note: note || `Payment received via ${paymentMode}`,
      createdAt: new Date().toISOString(),
    };

    setKhataTransactions((prev) => [newTx, ...prev]);
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              totalUdhaar: Math.max(0, c.totalUdhaar - amount),
              lastTransactionDate: new Date().toISOString().split('T')[0],
            }
          : c
      )
    );

    // If payment was in Cash, update today's cash drawer (galla)
    if (paymentMode === 'CASH') {
      setDailyGalla((prev) => {
        const collected = prev.cashUdhaarCollected + amount;
        const expected = prev.openingCash + prev.cashSales + collected - prev.cashExpenses - prev.cashWithdrawn;
        return {
          ...prev,
          cashUdhaarCollected: collected,
          expectedClosingCash: expected,
          actualClosingCash: expected,
        };
      });
    }
  };

  // Invoices & Billing
  const createInvoice = ({
    customerId,
    customerName,
    customerPhone,
    paymentMode,
    paymentBreakdown,
    cashReceived,
    changeReturned,
    notes,
  }: {
    customerId?: string;
    customerName: string;
    customerPhone?: string;
    paymentMode: PaymentMode;
    paymentBreakdown: PaymentBreakdown;
    cashReceived?: number;
    changeReturned?: number;
    notes?: string;
  }): Invoice => {
    const invoiceNum = `INV-${1000 + invoices.length + 1}`;
    const dateFormatted = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }) + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const invoiceItems: InvoiceItem[] = cart.map((item) => {
      const gross = item.unitPrice * item.quantity;
      const discount = (gross * item.discountPercent) / 100;
      const net = gross - discount;
      const tax = shopProfile.enableGst ? (net * (item.gstRate || 0)) / 100 : 0;
      return {
        productId: item.productId,
        name: item.name,
        unit: item.unit,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        costPrice: item.costPrice,
        mrp: item.mrp,
        discountPercent: item.discountPercent,
        gstRate: item.gstRate,
        gstAmount: tax,
        total: Math.round(net + tax),
      };
    });

    const netProfit = cartGrandTotal - cartTotalCost;

    let invoiceStatus: 'PAID' | 'PARTIAL' | 'UNPAID' = 'PAID';
    if (paymentMode === 'UDHAAR') {
      invoiceStatus = 'UNPAID';
    } else if (paymentMode === 'SPLIT' && paymentBreakdown.udhaar > 0) {
      invoiceStatus = paymentBreakdown.udhaar >= cartGrandTotal ? 'UNPAID' : 'PARTIAL';
    }

    const newInvoice: Invoice = {
      id: 'inv-' + Date.now(),
      invoiceNumber: invoiceNum,
      date: dateFormatted,
      customerId,
      customerName: customerName || 'Walk-in Customer',
      customerPhone,
      items: invoiceItems,
      subtotal: cartSubtotal,
      totalDiscount: cartDiscountTotal,
      totalTax: cartTaxTotal,
      roundOff: 0,
      grandTotal: cartGrandTotal,
      totalCost: cartTotalCost,
      netProfit,
      paymentMode,
      paymentBreakdown,
      cashReceived,
      changeReturned,
      status: invoiceStatus,
      notes,
      createdAt: new Date().toISOString(),
    };

    // 1. Deduct product inventory stock & log stock movement
    const nowIso = new Date().toISOString();
    const invoiceStockLogs: StockLog[] = [];
    setProducts((prev) =>
      prev.map((prod) => {
        const cartMatch = cart.find((c) => c.productId === prod.id);
        if (cartMatch && !cartMatch.isCustom) {
          const newQty = Math.max(0, prod.stockQty - cartMatch.quantity);
          invoiceStockLogs.push({
            id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
            productId: prod.id,
            productName: prod.name,
            type: 'SALE',
            quantityChange: -cartMatch.quantity,
            previousStock: prod.stockQty,
            newStock: newQty,
            reason: `Sold in Invoice #${invoiceNum} (${cartMatch.quantity} ${cartMatch.unit})`,
            timestamp: nowIso,
          });
          return {
            ...prod,
            stockQty: newQty,
            lastUpdated: nowIso,
          };
        }
        return prod;
      })
    );

    if (invoiceStockLogs.length > 0) {
      setStockLogs((prev) => [...invoiceStockLogs, ...prev]);
    }

    // 2. If Udhaar is part of this bill, log into Customer Khata
    const udhaarPortion = paymentMode === 'UDHAAR' ? cartGrandTotal : (paymentBreakdown?.udhaar || 0);
    if (udhaarPortion > 0 && customerId) {
      addKhataCredit(customerId, udhaarPortion, `Bill #${invoiceNum}`, invoiceNum);
    }

    // 3. If Cash was paid, update Daily Galla
    const cashPortion = paymentMode === 'CASH' ? cartGrandTotal : (paymentBreakdown?.cash || 0);
    if (cashPortion > 0) {
      setDailyGalla((prev) => {
        const newCashSales = prev.cashSales + cashPortion;
        const expected = prev.openingCash + newCashSales + prev.cashUdhaarCollected - prev.cashExpenses - prev.cashWithdrawn;
        return {
          ...prev,
          cashSales: newCashSales,
          expectedClosingCash: expected,
          actualClosingCash: expected,
        };
      });
    }

    // 4. Save Invoice
    setInvoices((prev) => [newInvoice, ...prev]);
    setSelectedInvoiceForModal(newInvoice);

    // 5. Clear Cart
    clearCart();

    return newInvoice;
  };

  const cancelInvoice = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.status === 'CANCELLED') return;

    // Restore stock
    setProducts((prev) =>
      prev.map((prod) => {
        const itemMatch = inv.items.find((it) => it.productId === prod.id);
        if (itemMatch) {
          return { ...prod, stockQty: prod.stockQty + itemMatch.quantity };
        }
        return prod;
      })
    );

    // If it was cash, adjust galla
    const cashPortion = inv.paymentMode === 'CASH' ? inv.grandTotal : (inv.paymentBreakdown?.cash || 0);
    if (cashPortion > 0) {
      setDailyGalla((prev) => {
        const newCashSales = Math.max(0, prev.cashSales - cashPortion);
        const expected = prev.openingCash + newCashSales + prev.cashUdhaarCollected - prev.cashExpenses - prev.cashWithdrawn;
        return {
          ...prev,
          cashSales: newCashSales,
          expectedClosingCash: expected,
        };
      });
    }

    // Update invoice status
    setInvoices((prev) =>
      prev.map((i) => (i.id === invoiceId ? { ...i, status: 'CANCELLED', notes: (i.notes || '') + ' [CANCELLED]' } : i))
    );
  };

  // Expenses & Galla
  const addExpense = (expData: Omit<Expense, 'id'>) => {
    const newExp: Expense = {
      ...expData,
      id: 'exp-' + Date.now(),
    };
    setExpenses((prev) => [newExp, ...prev]);

    // If paid via Cash, adjust Daily Galla
    if (expData.paymentMode === 'CASH') {
      setDailyGalla((prev) => {
        const newCashExpenses = prev.cashExpenses + expData.amount;
        const expected = prev.openingCash + prev.cashSales + prev.cashUdhaarCollected - newCashExpenses - prev.cashWithdrawn;
        return {
          ...prev,
          cashExpenses: newCashExpenses,
          expectedClosingCash: expected,
          actualClosingCash: expected,
        };
      });
    }
  };

  const deleteExpense = (id: string) => {
    const exp = expenses.find((e) => e.id === id);
    if (!exp) return;
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    if (exp.paymentMode === 'CASH') {
      setDailyGalla((prev) => {
        const newCashExpenses = Math.max(0, prev.cashExpenses - exp.amount);
        const expected = prev.openingCash + prev.cashSales + prev.cashUdhaarCollected - newCashExpenses - prev.cashWithdrawn;
        return {
          ...prev,
          cashExpenses: newCashExpenses,
          expectedClosingCash: expected,
        };
      });
    }
  };

  const updateDailyGallaOpening = (amount: number) => {
    setDailyGalla((prev) => {
      const expected = amount + prev.cashSales + prev.cashUdhaarCollected - prev.cashExpenses - prev.cashWithdrawn;
      const actual = prev.actualClosingCash !== undefined ? prev.actualClosingCash : expected;
      const diff = actual - expected;
      return {
        ...prev,
        openingCash: amount,
        expectedClosingCash: expected,
        actualClosingCash: actual,
        difference: diff,
      };
    });
  };

  const updateDailyGallaActualCash = (amount: number) => {
    setDailyGalla((prev) => {
      const diff = amount - prev.expectedClosingCash;
      return {
        ...prev,
        actualClosingCash: amount,
        difference: diff,
      };
    });
  };

  const closeDayGalla = (actualCounted: number, notes?: string) => {
    setDailyGalla((prev) => {
      const diff = actualCounted - prev.expectedClosingCash;
      return {
        ...prev,
        actualClosingCash: actualCounted,
        difference: diff,
        isClosed: true,
        notes: notes || prev.notes,
      };
    });
  };

  const updateShopProfile = (profile: Partial<ShopProfile>) => {
    setShopProfile((prev) => ({ ...prev, ...profile }));
  };

  // Dynamic Live Galla Reconciliation
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    // Reconcile cashSales from today's active invoices
    const liveCashSales = invoices
      .filter((inv) => inv.status !== 'CANCELLED' && (inv.createdAt?.startsWith(todayStr) || inv.createdAt?.includes(todayStr)))
      .reduce((sum, inv) => {
        if (inv.paymentMode === 'CASH') return sum + inv.grandTotal;
        if (inv.paymentMode === 'SPLIT' && inv.paymentBreakdown?.cash) return sum + inv.paymentBreakdown.cash;
        return sum;
      }, 0);

    // Reconcile cash from today's udhaar collections
    const liveCashUdhaar = khataTransactions
      .filter((tx) => tx.type === 'PAYMENT_RECEIVED' && tx.paymentMode === 'CASH' && (tx.date === todayStr || tx.createdAt?.startsWith(todayStr)))
      .reduce((sum, tx) => sum + tx.amount, 0);

    // Reconcile cash expenses of today
    const liveCashExpenses = expenses
      .filter((exp) => exp.paymentMode === 'CASH' && exp.date === todayStr)
      .reduce((sum, exp) => sum + exp.amount, 0);

    setDailyGalla((prev) => {
      const expected = prev.openingCash + liveCashSales + liveCashUdhaar - liveCashExpenses - (prev.cashWithdrawn || 0);
      const actual = prev.actualClosingCash !== undefined ? prev.actualClosingCash : expected;
      const diff = actual - expected;

      if (
        prev.cashSales === liveCashSales &&
        prev.cashUdhaarCollected === liveCashUdhaar &&
        prev.cashExpenses === liveCashExpenses &&
        prev.expectedClosingCash === expected &&
        prev.difference === diff
      ) {
        return prev;
      }

      return {
        ...prev,
        date: todayStr,
        cashSales: liveCashSales,
        cashUdhaarCollected: liveCashUdhaar,
        cashExpenses: liveCashExpenses,
        expectedClosingCash: expected,
        actualClosingCash: prev.actualClosingCash !== undefined ? prev.actualClosingCash : expected,
        difference: diff,
      };
    });
  }, [invoices, khataTransactions, expenses, todayStr]);
  const todayStats = useMemo(() => {
    const todayInvoices = invoices.filter((i) => i.status !== 'CANCELLED');
    let totalSales = 0;
    let totalProfit = 0;
    let cashSales = 0;
    let upiSales = 0;
    let cardSales = 0;
    let udhaarSales = 0;

    todayInvoices.forEach((inv) => {
      totalSales += inv.grandTotal;
      totalProfit += inv.netProfit;
      if (inv.paymentMode === 'CASH') cashSales += inv.grandTotal;
      else if (inv.paymentMode === 'UPI') upiSales += inv.grandTotal;
      else if (inv.paymentMode === 'CARD') cardSales += inv.grandTotal;
      else if (inv.paymentMode === 'UDHAAR') udhaarSales += inv.grandTotal;
      else if (inv.paymentMode === 'SPLIT' && inv.paymentBreakdown) {
        cashSales += inv.paymentBreakdown.cash || 0;
        upiSales += inv.paymentBreakdown.upi || 0;
        cardSales += inv.paymentBreakdown.card || 0;
        udhaarSales += inv.paymentBreakdown.udhaar || 0;
      }
    });

    const todayExps = expenses.filter((e) => e.date === todayStr);
    const totalExpAmount = todayExps.reduce((sum, e) => sum + e.amount, 0);

    return {
      totalSales,
      totalProfit,
      cashSales,
      upiSales,
      cardSales,
      udhaarSales,
      billsCount: todayInvoices.length,
      todayExpenses: totalExpAmount,
    };
  }, [invoices, expenses, todayStr]);

  const totalUdhaarBalance = useMemo(() => {
    return customers.reduce((sum, c) => sum + (c.totalUdhaar || 0), 0);
  }, [customers]);

  const lowStockProducts = useMemo(() => {
    return products.filter((p) => p.stockQty <= (p.minStockAlert || shopProfile.lowStockThresholdDefault));
  }, [products, shopProfile.lowStockThresholdDefault]);

  return (
    <ShopContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        setTheme,
        toggleTheme,
        t,
        activeTab,
        setActiveTab,
        products,
        addProduct,
        bulkAddProducts,
        updateProduct,
        updateProductMinStockAlert,
        deleteProduct,
        quickAdjustStock,
        bulkUpdateProductsStock,
        bulkUpdateProductsCategory,
        bulkDeleteProducts,
        loadDemoPreset,
        stockLogs,
        addStockLog,
        getProductStockLogs,
        cart,
        addToCart,
        removeFromCart,
        updateCartItemQty,
        updateCartItemPrice,
        updateCartItemDiscount,
        addCustomItem,
        clearCart,
        heldCarts,
        holdCurrentCart,
        restoreHeldCart,
        deleteHeldCart,
        cartSubtotal,
        cartDiscountTotal,
        cartTaxTotal,
        cartGrandTotal,
        cartTotalCost,
        invoices,
        createInvoice,
        cancelInvoice,
        selectedInvoiceForModal,
        setSelectedInvoiceForModal,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        khataTransactions,
        addKhataCredit,
        addKhataPayment,
        expenses,
        addExpense,
        deleteExpense,
        dailyGalla,
        updateDailyGallaOpening,
        updateDailyGallaActualCash,
        closeDayGalla,
        suppliers,
        shopProfile,
        updateShopProfile,
        todayStats,
        totalUdhaarBalance,
        lowStockProducts,
        formatCurrency,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
