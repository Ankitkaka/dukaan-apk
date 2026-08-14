import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Package,
  Barcode,
  IndianRupee,
  History,
  AlertTriangle,
  Check,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  Clock,
  Layers,
  Sparkles,
  ShieldCheck,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Product, ProductCategory, UnitType } from '../../types';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
}) => {
  const {
    addProduct,
    updateProduct,
    quickAdjustStock,
    getProductStockLogs,
    formatCurrency,
    t,
    language,
    shopProfile
  } = useShop();

  const [activeTab, setActiveTab] = useState<'DETAILS' | 'HISTORY'>('DETAILS');

  const [name, setName] = useState('');
  const [hindiName, setHindiName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('POSHAK_DRESS');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [costPrice, setCostPrice] = useState<number | ''>('');
  const [sellingPrice, setSellingPrice] = useState<number | ''>('');
  const [mrp, setMrp] = useState<number | ''>('');
  const [stockQty, setStockQty] = useState<number | ''>(10);
  const [minStockAlert, setMinStockAlert] = useState<number | ''>(5);
  const [unit, setUnit] = useState<UnitType>('pcs');
  const [gstRate, setGstRate] = useState<number>(0);

  // Manual stock adjustment fields inside History tab
  const [manualAdjDelta, setManualAdjDelta] = useState<number | ''>('');
  const [manualAdjType, setManualAdjType] = useState<'ADD' | 'SUBTRACT'>('ADD');
  const [manualAdjReason, setManualAdjReason] = useState<string>('Naya Maal / Supplier Restock');
  const [customReasonNote, setCustomReasonNote] = useState<string>('');
  const [adjSuccessToast, setAdjSuccessToast] = useState<string | null>(null);

  // Sync edit product into form
  useEffect(() => {
    setActiveTab('DETAILS');
    setManualAdjDelta('');
    setCustomReasonNote('');
    setAdjSuccessToast(null);

    if (productToEdit) {
      setName(productToEdit.name);
      setHindiName(productToEdit.hindiName || '');
      setCategory(productToEdit.category);
      setSku(productToEdit.sku);
      setBarcode(productToEdit.barcode || '');
      setCostPrice(productToEdit.costPrice);
      setSellingPrice(productToEdit.sellingPrice);
      setMrp(productToEdit.mrp);
      setStockQty(productToEdit.stockQty);
      setMinStockAlert(productToEdit.minStockAlert);
      setUnit(productToEdit.unit);
      setGstRate(productToEdit.gstRate || 0);
    } else {
      setName('');
      setHindiName('');
      setCategory('POSHAK_DRESS');
      setSku(`POSHAK-${Math.floor(1000 + Math.random() * 9000)}`);
      setBarcode('');
      setCostPrice('');
      setSellingPrice('');
      setMrp('');
      setStockQty(15);
      setMinStockAlert(shopProfile.lowStockThresholdDefault || 5);
      setUnit('pcs');
      setGstRate(0);
    }
  }, [productToEdit, isOpen, shopProfile.lowStockThresholdDefault]);

  // Product History Logs
  const historyLogs = useMemo(() => {
    if (!productToEdit) return [];
    return getProductStockLogs(productToEdit.id).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [productToEdit, getProductStockLogs]);

  // Live Margin % Calculation
  const marginStats = useMemo(() => {
    const cp = Number(costPrice) || 0;
    const sp = Number(sellingPrice) || 0;
    if (sp <= 0 || cp <= 0) return { profitPerUnit: 0, marginPercent: 0 };
    const profit = sp - cp;
    const margin = (profit / sp) * 100;
    return { profitPerUnit: profit, marginPercent: margin };
  }, [costPrice, sellingPrice]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sellingPrice || Number(sellingPrice) <= 0) return;

    const prodPayload = {
      name: name.trim(),
      hindiName: hindiName.trim() || undefined,
      category,
      sku: sku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      barcode: barcode.trim() || undefined,
      costPrice: costPrice !== '' ? Number(costPrice) : Number(sellingPrice) * 0.8,
      sellingPrice: Number(sellingPrice),
      mrp: mrp !== '' ? Number(mrp) : Number(sellingPrice),
      stockQty: Number(stockQty) || 0,
      minStockAlert: Number(minStockAlert) || 5,
      unit,
      gstRate: Number(gstRate) || 0,
      isActive: true,
    };

    if (productToEdit) {
      updateProduct(productToEdit.id, prodPayload);
    } else {
      addProduct(prodPayload);
    }

    onClose();
  };

  const handleApplyManualAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productToEdit || manualAdjDelta === '' || Number(manualAdjDelta) <= 0) return;

    const deltaValue = manualAdjType === 'ADD' ? Number(manualAdjDelta) : -Number(manualAdjDelta);
    const fullReason = customReasonNote.trim()
      ? `${manualAdjReason}: ${customReasonNote.trim()}`
      : manualAdjReason;

    quickAdjustStock(productToEdit.id, deltaValue, fullReason);

    // Update local modal stock state
    const newComputedStock = Math.max(0, Number(stockQty) + deltaValue);
    setStockQty(newComputedStock);

    setManualAdjDelta('');
    setCustomReasonNote('');
    setAdjSuccessToast(
      language === 'hi'
        ? `✓ स्टॉक अपडेट हुआ: ${deltaValue > 0 ? '+' : ''}${deltaValue} ${unit}`
        : `✓ Stock adjusted: ${deltaValue > 0 ? '+' : ''}${deltaValue} ${unit}`
    );
    setTimeout(() => setAdjSuccessToast(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[88vh]">
        
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-850 dark:bg-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                {productToEdit
                  ? language === 'hi'
                    ? 'सामान की जानकारी एवं स्टॉक'
                    : 'Product Details & Stock History'
                  : language === 'hi'
                  ? 'नया सामान जोड़ें'
                  : 'Add New Product'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {productToEdit
                  ? `${productToEdit.name} (SKU: ${productToEdit.sku})`
                  : language === 'hi' ? 'दुकान की इन्वेंट्री में नया आइटम सेव करें' : 'Register new item to inventory'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation (Product Details vs Stock History Log) */}
        {productToEdit && (
          <div className="flex items-center gap-2 px-5 pt-3 pb-1 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setActiveTab('DETAILS')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                activeTab === 'DETAILS'
                  ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'सामान का विवरण' : 'Product Details'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('HISTORY')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                activeTab === 'HISTORY'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'स्टॉक इतिहास व बदलाव' : 'Stock History Log'}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                activeTab === 'HISTORY'
                  ? 'bg-emerald-800 text-emerald-100'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}>
                {historyLogs.length}
              </span>
            </button>
          </div>
        )}

        {/* Tab 1: Product Form */}
        {activeTab === 'DETAILS' ? (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
            
            {/* Product Name & Hindi Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'hi' ? 'सामान का नाम (English) *' : 'Product Name *'}
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Laddu Gopal Heavy Zari Poshak (Size 3)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'hi' ? 'हिंदी नाम (वैकल्पिक)' : 'Hindi / Local Name (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder="जैसे: लड्डू गोपाल मखमली पोशाक (3 नंबर)"
                  value={hindiName}
                  onChange={(e) => setHindiName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Category & Unit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.filterCategory} *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="POSHAK_DRESS">{t.categories.POSHAK_DRESS}</option>
                  <option value="MUKUT_PAGDI">{t.categories.MUKUT_PAGDI}</option>
                  <option value="SHRINGAR_JEWELRY">{t.categories.SHRINGAR_JEWELRY}</option>
                  <option value="POOJA_SAMAGRI">{t.categories.POOJA_SAMAGRI}</option>
                  <option value="MURTI_IDOLS">{t.categories.MURTI_IDOLS}</option>
                  <option value="JHULA_SINGHASAN">{t.categories.JHULA_SINGHASAN}</option>
                  <option value="BARTAN_AARTI">{t.categories.BARTAN_AARTI}</option>
                  <option value="CHUNRI_ASAN">{t.categories.CHUNRI_ASAN}</option>
                  <option value="HAWAN_SAMAGRI">{t.categories.HAWAN_SAMAGRI}</option>
                  <option value="OTHER">{t.categories.OTHER}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.unit} *
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as UnitType)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="pkt">{t.units.pkt}</option>
                  <option value="pcs">{t.units.pcs}</option>
                  <option value="kg">{t.units.kg}</option>
                  <option value="gm">{t.units.gm}</option>
                  <option value="ltr">{t.units.ltr}</option>
                  <option value="box">{t.units.box}</option>
                  <option value="dozen">{t.units.dozen}</option>
                </select>
              </div>
            </div>

            {/* Pricing Row: Cost Price, Selling Price (Rate), MRP */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-750 space-y-2">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.costPrice} (₹)
                  </label>
                  <div className="relative">
                    <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      value={costPrice}
                      onChange={(e) =>
                        setCostPrice(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      className="w-full pl-7 pr-2 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-emerald-900 dark:text-emerald-300 mb-1">
                    {t.sellingPrice} (₹) *
                  </label>
                  <div className="relative">
                    <IndianRupee className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 absolute left-2.5 top-2.5" />
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="0.00"
                      value={sellingPrice}
                      onChange={(e) =>
                        setSellingPrice(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      className="w-full pl-7 pr-2 py-1.5 text-sm font-bold rounded-lg border border-emerald-400 dark:border-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.mrp} (₹)
                  </label>
                  <div className="relative">
                    <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      value={mrp}
                      onChange={(e) =>
                        setMrp(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      className="w-full pl-7 pr-2 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Live Margin & Profit Banner */}
              {marginStats.profitPerUnit > 0 && (
                <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400 font-semibold pt-1 border-t border-slate-200 dark:border-slate-700">
                  <span>Profit per {unit}: ₹{marginStats.profitPerUnit.toFixed(2)}</span>
                  <span className="bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                    {marginStats.marginPercent.toFixed(1)}% Margin
                  </span>
                </div>
              )}
            </div>

            {/* Stock Quantities & Alert */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.stock} ({unit}) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  min="0"
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'hi' ? 'कम स्टॉक अलर्ट सीमा' : 'Min Stock Alert Threshold'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={minStockAlert}
                  onChange={(e) =>
                    setMinStockAlert(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Barcode, SKU, GST */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Barcode
                </label>
                <div className="relative">
                  <Barcode className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Scan or enter"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full pl-8 pr-2 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  SKU / Code
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  GST Rate
                </label>
                <select
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                  className="w-full px-2 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value={0}>0% (Exempt / Dal / Milk / Puja)</option>
                  <option value={5}>5% (Poshak, Agarbatti, Dhoop)</option>
                  <option value={12}>12% (Brass Handicrafts, Aarti Thali)</option>
                  <option value={18}>18% (Ittar, Decorative Items)</option>
                  <option value={28}>28% (Luxury & Heavy Metal)</option>
                </select>
              </div>
            </div>

            {/* Form Actions */}
            <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{language === 'hi' ? 'सेव करें' : 'Save Product Details'}</span>
              </button>
            </div>
          </form>
        ) : (
          /* Tab 2: Stock History & Manual Adjustment Log */
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            
            {/* Quick Manual Adjustment Form inside History */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-750 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                  <PlusCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{language === 'hi' ? 'मैन्युअल स्टॉक जोड़ें / घटाएं' : 'Record Manual Stock Adjustment'}</span>
                </div>
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {language === 'hi' ? 'मौजूदा स्टॉक:' : 'Current Stock:'}{' '}
                  <span className="text-emerald-600 dark:text-emerald-400 font-black">{stockQty} {unit}</span>
                </div>
              </div>

              <form onSubmit={handleApplyManualAdjustment} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  
                  {/* Type (+ / -) */}
                  <div className="flex rounded-xl bg-white dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setManualAdjType('ADD')}
                      className={`flex-1 py-1 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1 ${
                        manualAdjType === 'ADD'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
                      }`}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      <span>+ {language === 'hi' ? 'आवक' : 'Add Stock'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setManualAdjType('SUBTRACT')}
                      className={`flex-1 py-1 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1 ${
                        manualAdjType === 'SUBTRACT'
                          ? 'bg-rose-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-rose-600'
                      }`}
                    >
                      <ArrowDownRight className="w-3.5 h-3.5" />
                      <span>- {language === 'hi' ? 'घटाव' : 'Reduce'}</span>
                    </button>
                  </div>

                  {/* Quantity */}
                  <div>
                    <input
                      type="number"
                      min="1"
                      required
                      placeholder={`Qty (${unit})`}
                      value={manualAdjDelta}
                      onChange={(e) =>
                        setManualAdjDelta(e.target.value === '' ? '' : Math.max(1, Number(e.target.value)))
                      }
                      className="w-full px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Reason Preset */}
                  <div>
                    <select
                      value={manualAdjReason}
                      onChange={(e) => setManualAdjReason(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Naya Maal / Supplier Restock">📦 Naya Maal / Supplier Lot</option>
                      <option value="Inventory Audit Correction">⚖️ Physical Count / Audit</option>
                      <option value="Damaged / Broken / Defect">⚠️ Damaged / Defect Piece</option>
                      <option value="Customer Return Restocked">🔄 Customer Return / Restock</option>
                      <option value="Temple / Festival Booking">🪔 Temple Special Booking</option>
                      <option value="Other Adjustment">📝 Other Manual Note</option>
                    </select>
                  </div>
                </div>

                {/* Optional Note & Submit */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={language === 'hi' ? 'वैकल्पिक टिप्पणी (जैसे: मथुरा पार्सल #42)' : 'Optional specific note (e.g. Parcel #42 from Vrindavan)'}
                    value={customReasonNote}
                    onChange={(e) => setCustomReasonNote(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer shrink-0"
                  >
                    {language === 'hi' ? 'दर्ज करें' : 'Log & Apply'}
                  </button>
                </div>

                {adjSuccessToast && (
                  <div className="text-xs text-emerald-700 dark:text-emerald-400 font-bold animate-in fade-in">
                    {adjSuccessToast}
                  </div>
                )}
              </form>
            </div>

            {/* History Timeline */}
            <div>
              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>{language === 'hi' ? 'हालिया स्टॉक बदलाव इतिहास' : 'Recent Stock Movement Log'}</span>
                <span className="text-[11px] font-normal text-slate-400">
                  {historyLogs.length} {language === 'hi' ? 'प्रविष्टियां' : 'entries'}
                </span>
              </h4>

              {historyLogs.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 space-y-1">
                  <Clock className="w-6 h-6 mx-auto text-slate-300 dark:text-slate-600" />
                  <p className="text-xs font-semibold">No stock movements recorded yet.</p>
                  <p className="text-[10px]">Stock changes made via POS bills or manual restock will appear here.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {historyLogs.map((log) => {
                    const isPositive = log.quantityChange > 0;
                    const isNegative = log.quantityChange < 0;
                    const isSale = log.type === 'SALE';
                    const isBulk = log.type === 'BULK_UPDATE';
                    const isCat = log.type === 'CATEGORY_CHANGE';
                    const isInitial = log.type === 'INITIAL';

                    return (
                      <div
                        key={log.id}
                        className="p-3 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-750 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`p-2 rounded-xl mt-0.5 shrink-0 ${
                              isInitial
                                ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                                : isSale
                                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                : isPositive
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : isNegative
                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {isInitial && <Package className="w-4 h-4" />}
                            {isSale && <TrendingDown className="w-4 h-4" />}
                            {!isInitial && !isSale && isPositive && <TrendingUp className="w-4 h-4" />}
                            {!isInitial && !isSale && isNegative && <ArrowDownRight className="w-4 h-4" />}
                            {!isInitial && !isSale && !isPositive && !isNegative && <Layers className="w-4 h-4" />}
                          </div>

                          <div className="space-y-0.5">
                            <div className="text-xs font-bold text-slate-900 dark:text-white">
                              {log.reason}
                            </div>
                            {log.notes && (
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {log.notes}
                              </div>
                            )}
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                              {new Date(log.timestamp).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}{' '}
                              &bull;{' '}
                              {new Date(log.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Balance Change Pill */}
                        <div className="text-right shrink-0">
                          {log.quantityChange !== 0 ? (
                            <span
                              className={`inline-block px-2 py-0.5 rounded-lg text-xs font-black ${
                                isPositive
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                              }`}
                            >
                              {isPositive ? `+${log.quantityChange}` : log.quantityChange} {unit}
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                              Config Update
                            </span>
                          )}

                          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-1">
                            {log.previousStock} ➔ <span className="font-bold text-slate-700 dark:text-slate-300">{log.newStock} {unit}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {language === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

