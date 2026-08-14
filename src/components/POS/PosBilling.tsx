import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  Tag,
  PauseCircle,
  Play,
  RotateCcw,
  User,
  UserPlus,
  CreditCard,
  QrCode,
  Banknote,
  BookOpen,
  Split,
  Printer,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Package,
  Layers,
  ArrowRight,
  Camera,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useShop } from '../../context/ShopContext';
import { Product, ProductCategory, Customer, PaymentMode, PaymentBreakdown } from '../../types';
import { QuickCustomerModal } from './QuickCustomerModal';
import { CustomItemModal } from './CustomItemModal';
import { HoldCartsModal } from './HoldCartsModal';
import { CameraScannerModal } from './CameraScannerModal';
import { playBarcodeBeep } from '../../utils/audioBeep';

export const PosBilling: React.FC = () => {
  const {
    products,
    cart,
    addToCart,
    removeFromCart,
    updateCartItemQty,
    updateCartItemPrice,
    updateCartItemDiscount,
    clearCart,
    heldCarts,
    holdCurrentCart,
    cartSubtotal,
    cartDiscountTotal,
    cartTaxTotal,
    cartGrandTotal,
    customers,
    createInvoice,
    shopProfile,
    updateShopProfile,
    formatCurrency,
    t,
    language,
  } = useShop();

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'ALL'>('ALL');
  const [barcodeInput, setBarcodeInput] = useState('');

  // Customer Selection
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);

  // Payment Options
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('CASH');
  const [cashReceived, setCashReceived] = useState<number | ''>('');
  const [splitCash, setSplitCash] = useState<number>(0);
  const [splitUpi, setSplitUpi] = useState<number>(0);
  const [splitCard, setSplitCard] = useState<number>(0);
  const [splitUdhaar, setSplitUdhaar] = useState<number>(0);
  const [billNotes, setBillNotes] = useState('');

  // Sub-Modals
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isCustomItemModalOpen, setIsCustomItemModalOpen] = useState(false);
  const [isHoldModalOpen, setIsHoldModalOpen] = useState(false);
  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const [barcodeToast, setBarcodeToast] = useState<{ msg: string; success: boolean } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const barcodeBufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);

  // Global Hardware Barcode Scanner Listener (USB / Bluetooth Barcode Guns)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore keystrokes when typing inside inputs, textareas, or selects
      const target = e.target as HTMLElement;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const currentTime = Date.now();
      const timeDiff = currentTime - lastKeyTimeRef.current;
      lastKeyTimeRef.current = currentTime;

      // Hardware barcode scanners send keystrokes extremely rapidly (< 50ms per key)
      if (e.key === 'Enter') {
        if (barcodeBufferRef.current.length >= 3) {
          const scannedCode = barcodeBufferRef.current.trim();
          barcodeBufferRef.current = '';
          handleBarcodeDetected(scannedCode);
        } else {
          barcodeBufferRef.current = '';
        }
        return;
      }

      if (e.key.length === 1) {
        if (timeDiff > 80 && !isInput) {
          // New barcode stream starting
          barcodeBufferRef.current = e.key;
        } else if (!isInput || timeDiff < 60) {
          barcodeBufferRef.current += e.key;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [products]);

  const showBarcodeToast = (msg: string, success: boolean) => {
    setBarcodeToast({ msg, success });
    setTimeout(() => {
      setBarcodeToast(null);
    }, 2800);
  };

  const handleBarcodeDetected = (rawCode: string) => {
    if (!rawCode) return;
    const trimmed = rawCode.trim();

    const matched = products.find(
      (p) =>
        p.barcode === trimmed ||
        p.sku.toLowerCase() === trimmed.toLowerCase()
    );

    if (matched) {
      if (matched.stockQty <= 0) {
        playBarcodeBeep(false);
        showBarcodeToast(
          language === 'hi'
            ? `⚠️ "${matched.name}" स्टॉक में समाप्त है!`
            : `⚠️ "${matched.name}" is Out of Stock!`,
          false
        );
      } else {
        playBarcodeBeep(true);
        addToCart(matched, 1);
        showBarcodeToast(
          language === 'hi'
            ? `✓ बारकोड स्कैन: "${matched.name}" बिल में जोड़ा गया (+1)`
            : `✓ Barcode Scanned: "${matched.name}" added to cart (+1)`,
          true
        );
      }
    } else {
      playBarcodeBeep(false);
      showBarcodeToast(
        language === 'hi'
          ? `❌ बारकोड "${trimmed}" का कोई सामान नहीं मिला`
          : `❌ No product found for barcode "${trimmed}"`,
        false
      );
      // Also populate search bar as fallback
      setSearchQuery(trimmed);
    }
  };

  // Selected customer object
  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === selectedCustomerId) || null;
  }, [customers, selectedCustomerId]);

  // Categories list
  const categoriesList: { id: ProductCategory | 'ALL'; label: string }[] = [
    { id: 'ALL', label: t.allCategories },
    { id: 'POSHAK_DRESS', label: t.categories.POSHAK_DRESS },
    { id: 'MUKUT_PAGDI', label: t.categories.MUKUT_PAGDI },
    { id: 'SHRINGAR_JEWELRY', label: t.categories.SHRINGAR_JEWELRY },
    { id: 'POOJA_SAMAGRI', label: t.categories.POOJA_SAMAGRI },
    { id: 'MURTI_IDOLS', label: t.categories.MURTI_IDOLS },
    { id: 'JHULA_SINGHASAN', label: t.categories.JHULA_SINGHASAN },
    { id: 'BARTAN_AARTI', label: t.categories.BARTAN_AARTI },
    { id: 'CHUNRI_ASAN', label: t.categories.CHUNRI_ASAN },
    { id: 'HAWAN_SAMAGRI', label: t.categories.HAWAN_SAMAGRI },
    { id: 'OTHER', label: t.categories.OTHER },
  ];

  // Filtered Products
  const filteredProducts = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return products.filter((p) => {
      if (!p.isActive) return false;
      const matchCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
      if (!matchCategory) return false;
      if (!query) return true;

      return (
        p.name.toLowerCase().includes(query) ||
        (p.hindiName && p.hindiName.toLowerCase().includes(query)) ||
        p.sku.toLowerCase().includes(query) ||
        (p.barcode && p.barcode.toLowerCase().includes(query))
      );
    });
  }, [products, searchQuery, selectedCategory]);

  // Filtered Customers for Quick Search
  const filteredCustomers = useMemo(() => {
    if (!customerSearchQuery.trim()) return customers.slice(0, 10);
    const q = customerSearchQuery.toLowerCase().trim();
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
  }, [customers, customerSearchQuery]);

  // Barcode Fast Scan Trigger
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;
    handleBarcodeDetected(barcodeInput.trim());
    setBarcodeInput('');
  };

  // Change Return Calculation
  const changeToReturn = useMemo(() => {
    if (paymentMode !== 'CASH' || cashReceived === '') return 0;
    const diff = Number(cashReceived) - cartGrandTotal;
    return diff > 0 ? diff : 0;
  }, [paymentMode, cashReceived, cartGrandTotal]);

  // Handle Checkout / Generate Bill
  const handleGenerateBill = () => {
    if (cart.length === 0) return;

    if (paymentMode === 'UDHAAR' && !selectedCustomer) {
      alert(
        language === 'hi'
          ? 'उधार बिल बनाने के लिए कृपया ग्राहक का नाम चुनें या नया ग्राहक जोड़ें।'
          : 'Please select a customer before creating an Udhaar (Credit) bill.'
      );
      return;
    }

    const breakdown: PaymentBreakdown = {
      cash: 0,
      upi: 0,
      card: 0,
      udhaar: 0,
    };

    if (paymentMode === 'CASH') breakdown.cash = cartGrandTotal;
    else if (paymentMode === 'UPI') breakdown.upi = cartGrandTotal;
    else if (paymentMode === 'CARD') breakdown.card = cartGrandTotal;
    else if (paymentMode === 'UDHAAR') breakdown.udhaar = cartGrandTotal;
    else if (paymentMode === 'SPLIT') {
      breakdown.cash = splitCash;
      breakdown.upi = splitUpi;
      breakdown.card = splitCard;
      breakdown.udhaar = splitUdhaar;
    }

    createInvoice({
      customerId: selectedCustomer?.id,
      customerName: selectedCustomer ? selectedCustomer.name : 'Walk-in Customer (दुकान ग्राहक)',
      customerPhone: selectedCustomer?.phone,
      paymentMode,
      paymentBreakdown: breakdown,
      cashReceived: paymentMode === 'CASH' && cashReceived !== '' ? Number(cashReceived) : undefined,
      changeReturned: changeToReturn > 0 ? changeToReturn : undefined,
      notes: billNotes.trim() || undefined,
    });

    // Fire celebratory confetti
    try {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch {
      // ignore
    }

    // Reset local states
    setSelectedCustomerId('');
    setPaymentMode('CASH');
    setCashReceived('');
    setSplitCash(0);
    setSplitUpi(0);
    setSplitCard(0);
    setSplitUdhaar(0);
    setBillNotes('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* 2-Column Responsive Layout: Left Catalog Grid, Right Live Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* LEFT COLUMN: Search, Categories & Product Cards (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Top Bar: Barcode Scan + Search Bar + Custom Item Button */}
          <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              
              {/* Instant Search Box */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={t.searchProductPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Barcode Fast Input & Camera Scanner Button */}
              <div className="flex items-center gap-1.5">
                <form onSubmit={handleBarcodeSubmit} className="relative w-36 sm:w-44">
                  <Barcode className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Scan Barcode..."
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    className="w-full pl-8 pr-2 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </form>

                <button
                  type="button"
                  onClick={() => setIsCameraScannerOpen(true)}
                  className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                  title="Open Camera Barcode Scanner"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Scan</span>
                </button>
              </div>

              {/* Custom Loose Item Button */}
              <button
                onClick={() => setIsCustomItemModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 dark:hover:bg-teal-900/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-bold transition-colors whitespace-nowrap shadow-xs"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>{t.customItem}</span>
              </button>
            </div>

            {/* Category Pills Slider */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
              {categoriesList.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product Items Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[68vh] overflow-y-auto pr-1">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-500 dark:text-slate-400">
                <Package className="w-12 h-12 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                <p className="text-sm font-semibold">{t.cartEmpty}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  Try clearing the search query or category filter.
                </p>
              </div>
            ) : (
              filteredProducts.map((product) => {
                const inCart = cart.find((item) => item.productId === product.id);
                const isLowStock = product.stockQty <= product.minStockAlert;
                const isOutOfStock = product.stockQty <= 0;

                return (
                  <div
                    key={product.id}
                    onClick={() => !isOutOfStock && addToCart(product, 1)}
                    className={`relative text-left p-3 rounded-2xl border transition-all select-none flex flex-col justify-between ${
                      isOutOfStock
                        ? 'bg-slate-100 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60 cursor-not-allowed'
                        : inCart
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-500 shadow-sm cursor-pointer ring-1 ring-emerald-400 dark:ring-emerald-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-600 hover:shadow-md cursor-pointer'
                    }`}
                  >
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                        {product.unit}
                      </span>
                      {isOutOfStock ? (
                        <span className="text-[10px] font-bold text-rose-700 dark:text-rose-400 bg-rose-100 dark:bg-rose-950/60 px-1.5 py-0.5 rounded">
                          {t.outOfStock}
                        </span>
                      ) : isLowStock ? (
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                          Stock: {product.stockQty}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                          Stock: {product.stockQty}
                        </span>
                      )}
                    </div>

                    {/* Product Name (Eng & Hindi) */}
                    <div className="mb-2">
                      {language === 'hi' && product.hindiName ? (
                        <>
                          <h4 className="text-xs font-black text-slate-900 dark:text-white line-clamp-2 leading-snug">
                            {product.hindiName}
                          </h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5 font-medium">
                            {product.name}
                          </p>
                        </>
                      ) : (
                        <>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                            {product.name}
                          </h4>
                          {product.hindiName && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5 font-medium">
                              {product.hindiName}
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    {/* Pricing & Cart Counter Button */}
                    <div className="flex items-end justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <div className="text-sm font-extrabold text-slate-900 dark:text-emerald-400">
                          {formatCurrency(product.sellingPrice)}
                        </div>
                        {product.mrp > product.sellingPrice && (
                          <div className="text-[10px] text-slate-400 line-through">
                            MRP {formatCurrency(product.mrp)}
                          </div>
                        )}
                      </div>

                      {inCart ? (
                        <div className="flex items-center gap-1 bg-emerald-600 text-white rounded-lg px-2 py-1 text-xs font-bold shadow-xs">
                          <span>{inCart.quantity} {t.inCart}</span>
                        </div>
                      ) : (
                        <button
                          disabled={isOutOfStock}
                          className="px-2 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 flex items-center gap-1 text-xs font-bold transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.addToCart}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Live Cart & Fast Checkout Panel (lg:col-span-5) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl shadow-md border border-slate-200 dark:border-slate-800 overflow-hidden sticky top-20">
          
          {/* Cart Header: Customer Selector + Hold / Park Buttons */}
          <div className="p-4 bg-slate-100/90 dark:bg-slate-900 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight flex items-center gap-1.5 text-slate-900 dark:text-white">
                  <span>{t.pos}</span>
                  <span className="bg-emerald-100 dark:bg-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs px-2 py-0.5 rounded-full font-bold">
                    {cart.reduce((sum, it) => sum + it.quantity, 0)} Items
                  </span>
                </h3>

                {/* GST Quick Toggle Button */}
                <button
                  type="button"
                  onClick={() => updateShopProfile({ enableGst: !shopProfile.enableGst })}
                  title={language === 'hi' ? 'GST बिलिंग मोड बदलें' : 'Toggle GST billing mode'}
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${
                    shopProfile.enableGst
                      ? 'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-500/40 hover:bg-emerald-500/25'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${shopProfile.enableGst ? 'bg-emerald-500 dark:bg-emerald-400 animate-pulse' : 'bg-slate-400 dark:bg-slate-500'}`} />
                  <span>{shopProfile.enableGst ? 'GST: ON' : 'Non-GST'}</span>
                </button>
              </div>

              {/* Hold / Held Carts Buttons */}
              <div className="flex items-center gap-1.5">
                {heldCarts.length > 0 && (
                  <button
                    onClick={() => setIsHoldModalOpen(true)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-900 dark:text-amber-300 text-xs font-bold border border-amber-300 dark:border-amber-500/40 transition-colors cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>{heldCarts.length} Held</span>
                  </button>
                )}
                {cart.length > 0 && (
                  <button
                    onClick={() => holdCurrentCart(undefined, selectedCustomer?.name, selectedCustomer?.phone)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    title={t.holdBill}
                  >
                    <PauseCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>{t.holdBill}</span>
                  </button>
                )}
                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="p-1 rounded-lg bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 dark:bg-slate-800 dark:hover:bg-rose-900/60 dark:text-slate-300 dark:hover:text-rose-300 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    title={t.clearCart}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Customer Selector dropdown + Add Customer modal */}
            <div className="relative">
              <div className="flex items-center gap-1.5">
                <div
                  onClick={() => setIsCustomerDropdownOpen(!isCustomerDropdownOpen)}
                  className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-2xs"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div className="text-left overflow-hidden">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {selectedCustomer ? selectedCustomer.name : t.walkInCustomer}
                      </div>
                      {selectedCustomer && (
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                          <span>{selectedCustomer.phone}</span>
                          {selectedCustomer.totalUdhaar > 0 && (
                            <span className="text-rose-600 dark:text-rose-400 font-bold">
                              Udhaar: {formatCurrency(selectedCustomer.totalUdhaar)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">▼</span>
                </div>

                <button
                  onClick={() => setIsCustomerModalOpen(true)}
                  className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors shadow-xs cursor-pointer"
                  title={t.addNewCustomer}
                >
                  <UserPlus className="w-4 h-4" />
                </button>
              </div>

              {/* Customer / Person Dropdown Popup with full dark & light mode styling */}
              {isCustomerDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 p-2.5 space-y-2 ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-md">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder={t.searchCustomer}
                      value={customerSearchQuery}
                      onChange={(e) => setCustomerSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/90 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>

                  <div className="max-h-52 overflow-y-auto space-y-1 pr-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomerId('');
                        setIsCustomerDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                        selectedCustomerId === ''
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/80'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{t.walkInCustomer}</span>
                      </div>
                      {selectedCustomerId === '' && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                    </button>

                    {filteredCustomers.map((cust) => {
                      const isSelected = selectedCustomerId === cust.id;
                      return (
                        <button
                          key={cust.id}
                          type="button"
                          onClick={() => {
                            setSelectedCustomerId(cust.id);
                            setIsCustomerDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between cursor-pointer border ${
                            isSelected
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100 border-emerald-300 dark:border-emerald-700 font-bold'
                              : 'border-transparent text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-semibold text-slate-900 dark:text-white truncate">
                              {cust.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                              {cust.phone}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {cust.totalUdhaar > 0 && (
                              <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-800/80 px-2 py-0.5 rounded-full">
                                {formatCurrency(cust.totalUdhaar)}
                              </span>
                            )}
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cart Items List */}
          <div className="p-3 max-h-[36vh] overflow-y-auto space-y-2 bg-slate-50/50 dark:bg-slate-950/40">
            {cart.length === 0 ? (
              <div className="py-12 text-center text-slate-400 dark:text-slate-500">
                <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-xs font-semibold">{t.cartEmpty}</p>
              </div>
            ) : (
              cart.map((item) => {
                const itemTotal = Math.round(
                  item.unitPrice * item.quantity * (1 - item.discountPercent / 100)
                );
                return (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-850 dark:bg-slate-900/90 p-2.5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                          {item.name}
                        </div>
                        {item.hindiName && (
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">{item.hindiName}</div>
                        )}
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-0.5 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Row Controls: Qty (+ / -), Editable Rate, Total */}
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-800">
                        <button
                          onClick={() => updateCartItemQty(item.id, item.quantity - 1)}
                          className="px-2 py-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          step="any"
                          value={item.quantity}
                          onChange={(e) => updateCartItemQty(item.id, Number(e.target.value))}
                          className="w-12 text-center font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-900 py-0.5 focus:outline-none text-xs"
                        />
                        <button
                          onClick={() => updateCartItemQty(item.id, item.quantity + 1)}
                          className="px-2 py-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Unit Price Input */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400">@</span>
                        <input
                          type="number"
                          step="any"
                          value={item.unitPrice}
                          onChange={(e) => updateCartItemPrice(item.id, Number(e.target.value))}
                          className="w-16 px-1.5 py-0.5 text-right font-semibold rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>

                      {/* Line Item Total */}
                      <div className="text-right font-extrabold text-slate-900 dark:text-emerald-400 text-xs min-w-[55px]">
                        {formatCurrency(itemTotal)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Cart Summary & Payment Breakdown */}
          {cart.length > 0 && (
            <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-3">
              
              {/* Financial Calculation Lines */}
              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div className="flex justify-between">
                  <span>{t.subtotal}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(cartSubtotal)}</span>
                </div>
                {cartDiscountTotal > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                    <span>{t.discount}</span>
                    <span>-{formatCurrency(cartDiscountTotal)}</span>
                  </div>
                )}
                {shopProfile.enableGst && cartTaxTotal > 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>{t.taxAmount} (GST)</span>
                    <span>+{formatCurrency(cartTaxTotal)}</span>
                  </div>
                )}
                {!shopProfile.enableGst && (
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{language === 'hi' ? 'बिल प्रकार (टैक्स):' : 'Bill Mode:'}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {language === 'hi' ? 'गैर-GST (0% टैक्स / सीधी रसीद)' : 'Non-GST (0% Tax Memo)'}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-1">
                  <span>{t.grandTotal}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 text-lg font-black">
                    {formatCurrency(cartGrandTotal)}
                  </span>
                </div>
              </div>

              {/* Payment Mode Selection Tabs */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.paymentMode}
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('CASH')}
                    className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all border ${
                      paymentMode === 'CASH'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>{t.cash}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('UPI')}
                    className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all border ${
                      paymentMode === 'UPI'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>{t.upi}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('UDHAAR')}
                    className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all border ${
                      paymentMode === 'UDHAAR'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{t.udhaar}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('CARD')}
                    className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all border ${
                      paymentMode === 'CARD'
                        ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>{t.card}</span>
                  </button>
                </div>

                {/* Mode Specific Inputs */}
                {paymentMode === 'CASH' && (
                  <div className="bg-emerald-50/60 dark:bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">{t.cashReceived}:</span>
                      <input
                        type="number"
                        placeholder={cartGrandTotal.toString()}
                        value={cashReceived}
                        onChange={(e) =>
                          setCashReceived(e.target.value === '' ? '' : Number(e.target.value))
                        }
                        className="w-28 px-2 py-1 text-sm font-bold text-right rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    {/* Quick Tender Note Buttons (₹100, ₹200, ₹500, exact) */}
                    <div className="flex items-center gap-1 justify-end">
                      <button
                        onClick={() => setCashReceived(cartGrandTotal)}
                        className="px-2 py-0.5 rounded bg-emerald-200 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-100 text-[10px] font-bold"
                      >
                        Exact
                      </button>
                      <button
                        onClick={() => setCashReceived(100)}
                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold"
                      >
                        ₹100
                      </button>
                      <button
                        onClick={() => setCashReceived(200)}
                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold"
                      >
                        ₹200
                      </button>
                      <button
                        onClick={() => setCashReceived(500)}
                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold"
                      >
                        ₹500
                      </button>
                    </div>

                    {changeToReturn > 0 && (
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300 pt-1 border-t border-emerald-200/60 dark:border-emerald-800/60">
                        <span>{t.changeReturn}:</span>
                        <span className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                          {formatCurrency(changeToReturn)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {paymentMode === 'UPI' && (
                  <div className="bg-indigo-50/70 dark:bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-indigo-950 dark:text-indigo-200">UPI ID: {shopProfile.upiId}</div>
                      <div className="text-[10px] text-indigo-600 dark:text-indigo-400">Scan QR on bill to pay</div>
                    </div>
                    <QrCode className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                  </div>
                )}

                {paymentMode === 'UDHAAR' && (
                  <div className="bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-800 text-xs">
                    {selectedCustomer ? (
                      <div>
                        <div className="font-bold text-rose-900 dark:text-rose-200">
                          Will be added to {selectedCustomer.name}&apos;s Khata
                        </div>
                        <div className="text-[11px] text-rose-700 dark:text-rose-400 mt-0.5">
                          New Balance will be:{' '}
                          <span className="font-bold">
                            {formatCurrency(selectedCustomer.totalUdhaar + cartGrandTotal)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>Please select a customer above for Udhaar bill.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Final Generate Bill & Print Action Button */}
              <button
                type="button"
                onClick={handleGenerateBill}
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{t.generateBill}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Barcode Scanner Floating Feedback Toast */}
      {barcodeToast && (
        <div
          className={`fixed bottom-6 left-6 z-50 px-4 py-2.5 rounded-2xl shadow-2xl border font-bold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 ${
            barcodeToast.success
              ? 'bg-emerald-700 border-emerald-500 text-white'
              : 'bg-rose-700 border-rose-500 text-white'
          }`}
        >
          {barcodeToast.success ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
          )}
          <span>{barcodeToast.msg}</span>
        </div>
      )}

      {/* Sub-Modals */}
      <QuickCustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onCustomerCreated={(cust) => setSelectedCustomerId(cust.id)}
      />

      <CustomItemModal
        isOpen={isCustomItemModalOpen}
        onClose={() => setIsCustomItemModalOpen(false)}
      />

      <HoldCartsModal
        isOpen={isHoldModalOpen}
        onClose={() => setIsHoldModalOpen(false)}
      />

      <CameraScannerModal
        isOpen={isCameraScannerOpen}
        onClose={() => setIsCameraScannerOpen(false)}
        onBarcodeDetected={handleBarcodeDetected}
      />
    </div>
  );
};
