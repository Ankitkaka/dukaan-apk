import React, { useState } from 'react';
import { X, Sliders, AlertTriangle, Check, ShieldCheck, Sparkles, Package } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { ProductCategory } from '../../types';

interface ThresholdConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThresholdConfigModal: React.FC<ThresholdConfigModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    shopProfile,
    updateShopProfile,
    products,
    updateProduct,
    formatCurrency,
    t,
    language,
  } = useShop();

  const [defaultThreshold, setDefaultThreshold] = useState<number>(
    shopProfile.lowStockThresholdDefault || 5
  );

  // Category specific thresholds
  const [categoryThresholds, setCategoryThresholds] = useState<Record<ProductCategory, number>>({
    POSHAK_DRESS: 5,
    MUKUT_PAGDI: 5,
    SHRINGAR_JEWELRY: 8,
    POOJA_SAMAGRI: 10,
    MURTI_IDOLS: 2,
    JHULA_SINGHASAN: 3,
    BARTAN_AARTI: 4,
    CHUNRI_ASAN: 6,
    HAWAN_SAMAGRI: 8,
    OTHER: 5,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [applyToExisting, setApplyToExisting] = useState(true);

  if (!isOpen) return null;

  const categories: { id: ProductCategory; label: string; iconEmoji: string }[] = [
    { id: 'POSHAK_DRESS', label: t.categories.POSHAK_DRESS, iconEmoji: '👗' },
    { id: 'MUKUT_PAGDI', label: t.categories.MUKUT_PAGDI, iconEmoji: '👑' },
    { id: 'SHRINGAR_JEWELRY', label: t.categories.SHRINGAR_JEWELRY, iconEmoji: '📿' },
    { id: 'POOJA_SAMAGRI', label: t.categories.POOJA_SAMAGRI, iconEmoji: '🪔' },
    { id: 'MURTI_IDOLS', label: t.categories.MURTI_IDOLS, iconEmoji: '✨' },
    { id: 'JHULA_SINGHASAN', label: t.categories.JHULA_SINGHASAN, iconEmoji: '🪑' },
    { id: 'BARTAN_AARTI', label: t.categories.BARTAN_AARTI, iconEmoji: '🔔' },
    { id: 'CHUNRI_ASAN', label: t.categories.CHUNRI_ASAN, iconEmoji: '🚩' },
    { id: 'HAWAN_SAMAGRI', label: t.categories.HAWAN_SAMAGRI, iconEmoji: '🪵' },
    { id: 'OTHER', label: t.categories.OTHER, iconEmoji: '📦' },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Update shop profile default
    updateShopProfile({
      lowStockThresholdDefault: Math.max(1, Number(defaultThreshold) || 5),
    });

    // 2. If applyToExisting is selected, update all products according to category thresholds
    if (applyToExisting) {
      products.forEach((prod) => {
        const catThreshold = categoryThresholds[prod.category] ?? defaultThreshold;
        updateProduct(prod.id, {
          minStockAlert: catThreshold,
        });
      });
    }

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  // Preview how many items will be low stock with current settings
  const simulatedLowStockCount = products.filter((p) => {
    const threshold = categoryThresholds[p.category] ?? defaultThreshold;
    return p.stockQty <= threshold;
  }).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                {language === 'hi' ? 'कम स्टॉक चेतावनी सीमा (Stock Alert Threshold)' : 'Stock Alert Threshold Settings'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'hi'
                  ? 'लड्डू गोपाल पोशाक, मुकुट व पूजा सामग्री के लिए न्यूनतम स्टॉक सेट करें'
                  : 'Configure minimum stock alert triggers for Laddu Gopal, Poshak & Pooja items'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          
          {/* Global Default Setting */}
          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-bold text-amber-950 dark:text-amber-200 text-sm flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{language === 'hi' ? 'दुकान की मुख्य न्यूनतम सीमा (Default Threshold)' : 'Store Default Minimum Threshold'}</span>
              </div>
              <p className="text-xs text-amber-800/80 dark:text-amber-300/70 mt-0.5">
                {language === 'hi'
                  ? 'जब किसी सामान का स्टॉक इससे कम होगा तो पीली चेतावनी दिखेगी'
                  : 'Triggers visual warning flag when stock falls to or below this quantity'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="1000"
                value={defaultThreshold}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  setDefaultThreshold(val);
                }}
                className="w-20 px-3 py-1.5 text-center font-extrabold text-sm rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Pcs</span>
            </div>
          </div>

          {/* Category-Wise Threshold Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {language === 'hi' ? 'श्रेणी अनुसार न्यूनतम सीमा (Category Specific Rules)' : 'Category Specific Thresholds'}
              </label>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                {simulatedLowStockCount} {language === 'hi' ? 'आइटम अलर्ट होंगे' : 'items currently low stock'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {categories.map((cat) => {
                const currentVal = categoryThresholds[cat.id] ?? defaultThreshold;
                return (
                  <div
                    key={cat.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-2 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg shrink-0">{cat.iconEmoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                          {cat.label}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min="1"
                        max="500"
                        value={currentVal}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value) || 1);
                          setCategoryThresholds((prev) => ({
                            ...prev,
                            [cat.id]: val,
                          }));
                        }}
                        className="w-14 px-2 py-1 text-center text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500"
                      />
                      <span className="text-[10px] text-slate-400 font-mono">pcs</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Apply to existing products checkbox */}
          <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 flex items-center gap-2.5">
            <input
              type="checkbox"
              id="applyExisting"
              checked={applyToExisting}
              onChange={(e) => setApplyToExisting(e.target.checked)}
              className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 dark:bg-slate-900 cursor-pointer"
            />
            <label htmlFor="applyExisting" className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              {language === 'hi'
                ? 'दुकान के सभी मौजूदा सामानों (Existing Inventory) पर तुरंत लागू करें'
                : 'Apply these thresholds to all existing products in inventory right now'}
            </label>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              {savedSuccess && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  {language === 'hi' ? 'सीमा सफलतापूर्वक सुरक्षित कर दी गई!' : 'Thresholds saved successfully!'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{language === 'hi' ? 'सेव करें व अलर्ट चालू करें' : 'Save & Update Alerts'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
