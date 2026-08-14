import React, { useState, useMemo } from 'react';
import {
  Package,
  Search,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  Download,
  RotateCcw,
  TrendingUp,
  Boxes,
  IndianRupee,
  Sparkles,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  Sliders,
  FileSpreadsheet,
  AlertCircle,
  ShieldAlert,
  ChevronDown,
  Layers
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Product, ProductCategory } from '../../types';
import { ProductModal } from './ProductModal';
import { ThresholdConfigModal } from './ThresholdConfigModal';
import { BulkImportModal } from './BulkImportModal';

export const InventoryView: React.FC = () => {
  const {
    products,
    deleteProduct,
    quickAdjustStock,
    updateProductMinStockAlert,
    shopProfile,
    loadDemoPreset,
    formatCurrency,
    t,
    language,
  } = useShop();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'ALL' | 'POSHAK_ALERTS' | 'PUJA_ALERTS'>('ALL');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isThresholdModalOpen, setIsThresholdModalOpen] = useState(false);
  const [isBulkImportModalOpen, setIsBulkImportModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState<string | null>(null);
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);

  const confirmDeleteProduct = () => {
    if (!productToDelete) return;
    deleteProduct(productToDelete.id);
    const name = productToDelete.name;
    setProductToDelete(null);
    setDeleteSuccessMsg(language === 'hi' ? `✓ सामान "${name}" हटा दिया गया` : `✓ Product "${name}" deleted`);
    setTimeout(() => setDeleteSuccessMsg(null), 3000);
  };

  // Financial Stock Calculations & Low Stock Analytics
  const inventoryStats = useMemo(() => {
    let totalCostVal = 0;
    let totalRetailVal = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    const criticalItems: Product[] = [];
    const poshakAlerts: Product[] = [];
    const pujaAlerts: Product[] = [];

    products.forEach((p) => {
      if (!p.isActive) return;
      const costVal = p.costPrice * p.stockQty;
      const retailVal = p.sellingPrice * p.stockQty;

      totalCostVal += costVal;
      totalRetailVal += retailVal;

      const threshold = p.minStockAlert || shopProfile.lowStockThresholdDefault || 5;

      if (p.stockQty <= 0) {
        outOfStockCount++;
        criticalItems.push(p);
      } else if (p.stockQty <= threshold) {
        lowStockCount++;
        criticalItems.push(p);
      }

      if (p.stockQty <= threshold) {
        if (
          p.category === 'POSHAK_DRESS' ||
          p.category === 'MUKUT_PAGDI' ||
          p.category === 'SHRINGAR_JEWELRY' ||
          p.category === 'MURTI_IDOLS'
        ) {
          poshakAlerts.push(p);
        } else if (
          p.category === 'POOJA_SAMAGRI' ||
          p.category === 'HAWAN_SAMAGRI' ||
          p.category === 'BARTAN_AARTI'
        ) {
          pujaAlerts.push(p);
        }
      }
    });

    const potentialProfit = totalRetailVal - totalCostVal;

    return {
      totalCostVal,
      totalRetailVal,
      potentialProfit,
      totalItems: products.length,
      lowStockCount,
      outOfStockCount,
      totalAlertsCount: lowStockCount + outOfStockCount,
      criticalItems,
      poshakAlerts,
      pujaAlerts,
    };
  }, [products, shopProfile.lowStockThresholdDefault]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return products.filter((p) => {
      if (!p.isActive) return false;

      const threshold = p.minStockAlert || shopProfile.lowStockThresholdDefault || 5;

      // Special alert quick categories
      if (selectedCategory === 'POSHAK_ALERTS') {
        const isPoshakType =
          p.category === 'POSHAK_DRESS' ||
          p.category === 'MUKUT_PAGDI' ||
          p.category === 'SHRINGAR_JEWELRY' ||
          p.category === 'MURTI_IDOLS';
        if (!isPoshakType || p.stockQty > threshold) return false;
      } else if (selectedCategory === 'PUJA_ALERTS') {
        const isPujaType =
          p.category === 'POOJA_SAMAGRI' ||
          p.category === 'HAWAN_SAMAGRI' ||
          p.category === 'BARTAN_AARTI';
        if (!isPujaType || p.stockQty > threshold) return false;
      } else if (selectedCategory !== 'ALL') {
        if (p.category !== selectedCategory) return false;
      }

      if (stockFilter === 'LOW_STOCK' && (p.stockQty > threshold || p.stockQty <= 0)) return false;
      if (stockFilter === 'OUT_OF_STOCK' && p.stockQty > 0) return false;
      if (stockFilter === 'IN_STOCK' && p.stockQty <= 0) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.hindiName && p.hindiName.toLowerCase().includes(q)) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.includes(q))
      );
    });
  }, [products, searchQuery, selectedCategory, stockFilter, shopProfile.lowStockThresholdDefault]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Product Name',
      'Hindi Name',
      'Category',
      'SKU',
      'Barcode',
      'Cost Price',
      'Selling Price',
      'MRP',
      'Stock Qty',
      'Unit',
      'Min Stock Alert',
      'GST Rate'
    ];
    const rows = products.map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      `"${(p.hindiName || '').replace(/"/g, '""')}"`,
      p.category,
      p.sku,
      p.barcode || '',
      p.costPrice,
      p.sellingPrice,
      p.mrp,
      p.stockQty,
      p.unit,
      p.minStockAlert || shopProfile.lowStockThresholdDefault || 5,
      `${p.gstRate || 0}%`
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Dukaan_Inventory_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
      
      {/* Top Header & Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Boxes className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>{t.inventory}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.inventorySubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Threshold Config Button */}
          <button
            onClick={() => setIsThresholdModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            title="Configure Low Stock Alert Thresholds"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'स्टॉक सीमा (Alerts)' : 'Alert Thresholds'}</span>
          </button>

          {/* Bulk Import / CSV Button */}
          <button
            onClick={() => setIsBulkImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            title="Bulk Add or Paste CSV Products"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'थोक में जोड़ें (Bulk / CSV)' : 'Bulk Add / CSV'}</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportCsv}</span>
          </button>

          {/* Add Product Button */}
          <button
            onClick={() => {
              setProductToEdit(null);
              setIsProductModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addProduct}</span>
          </button>
        </div>
      </div>

      {/* DEDICATED LOW STOCK NOTIFICATION / ALERT BANNER */}
      {inventoryStats.totalAlertsCount > 0 && !isBannerDismissed && (
        <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-50 via-amber-50/80 to-rose-50 dark:from-amber-950/40 dark:via-slate-900 dark:to-rose-950/30 border border-amber-300/80 dark:border-amber-800/60 shadow-sm animate-in fade-in slide-in-from-top-2 flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500 text-white shadow-md shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  {language === 'hi'
                    ? `⚠️ ${inventoryStats.totalAlertsCount} सामानों का स्टॉक न्यूनतम सीमा से कम है!`
                    : `⚠️ ${inventoryStats.totalAlertsCount} Items below minimum stock threshold!`}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                  {inventoryStats.outOfStockCount} Out of Stock
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                  {inventoryStats.lowStockCount} Low Stock (&lt; Min)
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {language === 'hi'
                  ? `लड्डू गोपाल पोशाक (${inventoryStats.poshakAlerts.length}) व पूजा सामग्री (${inventoryStats.pujaAlerts.length}) का नया स्टॉक मंगाएं।`
                  : `Laddu Gopal & Poshak items (${inventoryStats.poshakAlerts.length}) and Pooja samagri (${inventoryStats.pujaAlerts.length}) require urgent supplier reorder.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setStockFilter('LOW_STOCK');
                setSelectedCategory('ALL');
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              {language === 'hi' ? 'कम स्टॉक देखें' : 'View Low Stock'}
            </button>

            {inventoryStats.poshakAlerts.length > 0 && (
              <button
                onClick={() => {
                  setSelectedCategory('POSHAK_ALERTS');
                  setStockFilter('ALL');
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                👗 {language === 'hi' ? 'पोशाक अलर्ट' : 'Poshak Alerts'} ({inventoryStats.poshakAlerts.length})
              </button>
            )}

            {inventoryStats.pujaAlerts.length > 0 && (
              <button
                onClick={() => {
                  setSelectedCategory('PUJA_ALERTS');
                  setStockFilter('ALL');
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                🪔 {language === 'hi' ? 'पूजा सामग्री अलर्ट' : 'Puja Alerts'} ({inventoryStats.pujaAlerts.length})
              </button>
            )}

            <button
              onClick={() => setIsBannerDismissed(true)}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold"
              title="Dismiss banner"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.totalInventoryValue}
          </div>
          <div className="text-lg font-black text-slate-900 dark:text-white mt-1">
            {formatCurrency(inventoryStats.totalCostVal)}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{inventoryStats.totalItems} Items in stock</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.totalSellingValue}
          </div>
          <div className="text-lg font-black text-blue-600 dark:text-blue-400 mt-1">
            {formatCurrency(inventoryStats.totalRetailVal)}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">At retail selling rates</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.potentialProfit}
          </div>
          <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(inventoryStats.potentialProfit)}
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
            {inventoryStats.totalRetailVal > 0
              ? `${((inventoryStats.potentialProfit / inventoryStats.totalRetailVal) * 100).toFixed(1)}% Avg Margin`
              : '0%'}
          </div>
        </div>

        <div
          onClick={() => setIsThresholdModalOpen(true)}
          className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-amber-200 dark:border-amber-900/60 shadow-2xs cursor-pointer hover:border-amber-400 transition-colors"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span>Stock Alerts</span>
            <Sliders className="w-3 h-3 text-amber-500" />
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-lg font-black text-amber-600 dark:text-amber-400">
              {inventoryStats.lowStockCount} Low
            </span>
            <span className="text-xs text-slate-300 dark:text-slate-700">/</span>
            <span className="text-lg font-black text-rose-600 dark:text-rose-400">
              {inventoryStats.outOfStockCount} Out
            </span>
          </div>
          <div className="text-[10px] text-amber-700 dark:text-amber-400 font-bold mt-0.5 flex items-center gap-1">
            <span>⚙️ Min Threshold: {shopProfile.lowStockThresholdDefault || 5} pcs</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={t.searchInventory}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        {/* Category & Alert Dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as any)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="ALL">{t.allCategories}</option>
            <option value="POSHAK_ALERTS">⚠️ 👗 Laddu Gopal & Poshak Alerts</option>
            <option value="PUJA_ALERTS">⚠️ 🪔 Pooja & Hawan Alerts</option>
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

          {/* Stock Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => {
                setStockFilter('ALL');
                if (selectedCategory === 'POSHAK_ALERTS' || selectedCategory === 'PUJA_ALERTS') {
                  setSelectedCategory('ALL');
                }
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                stockFilter === 'ALL' && selectedCategory !== 'POSHAK_ALERTS' && selectedCategory !== 'PUJA_ALERTS'
                  ? 'bg-white dark:bg-slate-700 shadow-2xs text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.allStock}
            </button>
            <button
              onClick={() => setStockFilter('LOW_STOCK')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 ${
                stockFilter === 'LOW_STOCK'
                  ? 'bg-amber-500 text-white shadow-2xs font-extrabold'
                  : 'text-amber-700 dark:text-amber-400 hover:bg-amber-100/50 dark:hover:bg-amber-950/40'
              }`}
            >
              <span>{t.lowStock}</span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200">
                {inventoryStats.lowStockCount}
              </span>
            </button>
            <button
              onClick={() => setStockFilter('OUT_OF_STOCK')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 ${
                stockFilter === 'OUT_OF_STOCK'
                  ? 'bg-rose-600 text-white shadow-2xs font-extrabold'
                  : 'text-rose-700 dark:text-rose-400 hover:bg-rose-100/50 dark:hover:bg-rose-950/40'
              }`}
            >
              <span>{t.noStock}</span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-200">
                {inventoryStats.outOfStockCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Products Table with Enhanced Visual Flags */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-750 text-slate-600 dark:text-slate-300 uppercase font-semibold">
              <tr>
                <th className="px-4 py-3">{t.productName}</th>
                <th className="px-3 py-3">{t.filterCategory}</th>
                <th className="px-3 py-3 text-right">{t.costPrice}</th>
                <th className="px-3 py-3 text-right">{t.sellingPrice}</th>
                <th className="px-3 py-3 text-right">{t.margin}</th>
                <th className="px-3 py-3 text-center">Stock & Alert Flag</th>
                <th className="px-3 py-3 text-center">{t.quickRestock}</th>
                <th className="px-4 py-3 text-right">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400 dark:text-slate-500 font-medium space-y-2">
                    <Package className="w-8 h-8 text-slate-400 mx-auto" />
                    <div>No products found matching the criteria.</div>
                    {stockFilter !== 'ALL' && (
                      <button
                        onClick={() => {
                          setStockFilter('ALL');
                          setSelectedCategory('ALL');
                        }}
                        className="text-xs text-emerald-600 dark:text-emerald-400 font-bold underline"
                      >
                        Reset filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const profit = p.sellingPrice - p.costPrice;
                  const marginPct = p.sellingPrice > 0 ? (profit / p.sellingPrice) * 100 : 0;
                  const threshold = p.minStockAlert || shopProfile.lowStockThresholdDefault || 5;
                  const isLow = p.stockQty <= threshold && p.stockQty > 0;
                  const isOut = p.stockQty <= 0;

                  return (
                    <tr
                      key={p.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${
                        isOut
                          ? 'bg-rose-50/30 dark:bg-rose-950/15'
                          : isLow
                          ? 'bg-amber-50/30 dark:bg-amber-950/15'
                          : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {isOut ? (
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                          ) : isLow ? (
                            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-emerald-500/50 shrink-0" />
                          )}

                          <div>
                            {language === 'hi' && p.hindiName ? (
                              <>
                                <div className="font-bold text-slate-900 dark:text-white">{p.hindiName}</div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{p.name}</div>
                              </>
                            ) : (
                              <>
                                <div className="font-bold text-slate-900 dark:text-white">{p.name}</div>
                                {p.hindiName && (
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{p.hindiName}</div>
                                )}
                              </>
                            )}
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                              SKU: {p.sku} {p.barcode ? `• Barcode: ${p.barcode}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md text-[11px] font-medium">
                          {t.categories[p.category] || p.category}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-right font-medium text-slate-600 dark:text-slate-400">
                        {formatCurrency(p.costPrice)}
                      </td>

                      <td className="px-3 py-3 text-right font-bold text-slate-900 dark:text-emerald-400">
                        {formatCurrency(p.sellingPrice)}
                        {p.mrp > p.sellingPrice && (
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 line-through">
                            MRP {formatCurrency(p.mrp)}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3 text-right">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            marginPct >= 20
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : marginPct >= 10
                              ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                              : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {marginPct.toFixed(0)}%
                        </span>
                      </td>

                      {/* Stock & Visual Flag Indicator */}
                      <td className="px-3 py-3 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <span
                            className={`px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1 shadow-2xs ${
                              isOut
                                ? 'bg-rose-600 text-white animate-pulse'
                                : isLow
                                ? 'bg-amber-500 text-white'
                                : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                            }`}
                          >
                            {isOut && <AlertCircle className="w-3 h-3 text-white" />}
                            {isLow && <AlertTriangle className="w-3 h-3 text-white" />}
                            <span>{p.stockQty} {p.unit}</span>
                          </span>

                          <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                            <span>Min:</span>
                            <input
                              type="number"
                              min="0"
                              max="999"
                              value={p.minStockAlert || threshold}
                              onChange={(e) => {
                                const val = Math.max(0, Number(e.target.value) || 0);
                                updateProductMinStockAlert(p.id, val);
                              }}
                              className="w-10 px-1 py-0.5 text-center text-[10px] font-bold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                              title="Click to change minimum stock alert trigger"
                            />
                          </div>
                        </div>
                      </td>

                      {/* Quick Restock Steppers */}
                      <td className="px-3 py-3 text-center">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => quickAdjustStock(p.id, 5)}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-300 hover:text-emerald-800 dark:hover:text-emerald-300 font-bold text-[11px] transition-colors"
                            title="Add 5"
                          >
                            +5
                          </button>
                          <button
                            onClick={() => quickAdjustStock(p.id, 10)}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-300 hover:text-emerald-800 dark:hover:text-emerald-300 font-bold text-[11px] transition-colors"
                            title="Add 10"
                          >
                            +10
                          </button>
                          <button
                            onClick={() => quickAdjustStock(p.id, 50)}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-300 hover:text-emerald-800 dark:hover:text-emerald-300 font-bold text-[11px] transition-colors"
                            title="Add 50"
                          >
                            +50
                          </button>
                        </div>
                      </td>

                      {/* Actions (Edit / Delete) */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setProductToEdit(p);
                              setIsProductModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                            title={t.editProduct}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setProductToDelete(p)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title={t.deleteProduct}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Product Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                  {language === 'hi' ? 'सामान हटाएं?' : 'Delete Product?'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'hi' ? 'क्या आप इस आइटम को इन्वेंट्री से हटाना चाहते हैं?' : 'Are you sure you want to remove this item?'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs space-y-1">
              <div className="font-bold text-slate-900 dark:text-white flex justify-between">
                <span>{productToDelete.name}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">{formatCurrency(productToDelete.sellingPrice)}</span>
              </div>
              {productToDelete.hindiName && (
                <div className="text-slate-500 dark:text-slate-400 text-[11px]">{productToDelete.hindiName}</div>
              )}
              <div className="text-slate-400 text-[10px] pt-1">
                Stock: {productToDelete.stockQty} {productToDelete.unit} &bull; Barcode: {productToDelete.barcode || 'N/A'}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                onClick={confirmDeleteProduct}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
              >
                {language === 'hi' ? 'हाँ, हटाएं' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {deleteSuccessMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-emerald-500 font-bold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{deleteSuccessMsg}</span>
        </div>
      )}

      {/* Product Add / Edit Modal */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setProductToEdit(null);
        }}
        productToEdit={productToEdit}
      />

      {/* Threshold Config Modal */}
      <ThresholdConfigModal
        isOpen={isThresholdModalOpen}
        onClose={() => setIsThresholdModalOpen(false)}
      />

      {/* Bulk Import / CSV Modal */}
      <BulkImportModal
        isOpen={isBulkImportModalOpen}
        onClose={() => setIsBulkImportModalOpen(false)}
      />
    </div>
  );
};
