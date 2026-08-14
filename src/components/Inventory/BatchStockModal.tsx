import React, { useState } from 'react';
import { X, Layers, ArrowUpRight, ArrowDownRight, Check, PackageCheck } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Product } from '../../types';

interface BatchStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProducts: Product[];
  onComplete: () => void;
}

export const BatchStockModal: React.FC<BatchStockModalProps> = ({
  isOpen,
  onClose,
  selectedProducts,
  onComplete,
}) => {
  const { bulkUpdateProductsStock, language } = useShop();

  const [mode, setMode] = useState<'ADD' | 'SUBTRACT' | 'SET_FIXED'>('ADD');
  const [amount, setAmount] = useState<number | ''>(10);
  const [reason, setReason] = useState<string>('Batch supplier restock');

  if (!isOpen || selectedProducts.length === 0) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount === '' || Number(amount) < 0) return;

    const num = Number(amount);
    const productIds = selectedProducts.map((p) => p.id);

    if (mode === 'SET_FIXED') {
      bulkUpdateProductsStock(
        productIds,
        num,
        true,
        reason || `Batch set fixed inventory to ${num}`
      );
    } else {
      const delta = mode === 'ADD' ? num : -num;
      bulkUpdateProductsStock(
        productIds,
        delta,
        false,
        reason || (mode === 'ADD' ? `Batch restock (+${num})` : `Batch reduction (-${num})`)
      );
    }

    onComplete();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-850 dark:bg-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                {language === 'hi' ? 'थोक में स्टॉक बदलें' : 'Batch Update Stock'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedProducts.length} {language === 'hi' ? 'आइटम चुने गए' : 'items selected'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Mode Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {language === 'hi' ? 'बदलाव का प्रकार चुनें' : 'Select Adjustment Type'}
            </label>
            <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setMode('ADD')}
                className={`py-2 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1 ${
                  mode === 'ADD'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+ {language === 'hi' ? 'जोड़ें' : 'Add'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('SUBTRACT')}
                className={`py-2 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1 ${
                  mode === 'SUBTRACT'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-rose-600'
                }`}
              >
                <ArrowDownRight className="w-3.5 h-3.5" />
                <span>- {language === 'hi' ? 'घटाएं' : 'Reduce'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('SET_FIXED')}
                className={`py-2 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1 ${
                  mode === 'SET_FIXED'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-blue-600'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>= {language === 'hi' ? 'तय करें' : 'Set To'}</span>
              </button>
            </div>
          </div>

          {/* Amount input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {mode === 'SET_FIXED'
                ? language === 'hi' ? 'नया फिक्स स्टॉक मान' : 'Fixed Stock Quantity to Set'
                : language === 'hi' ? 'स्टॉक मात्रा (संख्या)' : 'Stock Quantity Value'}
            </label>
            <input
              type="number"
              min="0"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
              className="w-full px-3.5 py-2 text-sm font-black rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Reason note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {language === 'hi' ? 'बदलाव का कारण (Log Note)' : 'Reason / Activity Log Note'}
            </label>
            <input
              type="text"
              placeholder="e.g. Received shipment lot from Vrindavan supplier"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Impact preview summary */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-750 text-xs space-y-1.5">
            <div className="font-bold text-slate-700 dark:text-slate-300">
              {language === 'hi' ? 'प्रभावित होने वाले आइटम:' : 'Affected Selected Products:'}
            </div>
            <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
              {selectedProducts.slice(0, 5).map((p) => {
                const newStock =
                  mode === 'SET_FIXED'
                    ? Number(amount) || 0
                    : mode === 'ADD'
                    ? p.stockQty + (Number(amount) || 0)
                    : Math.max(0, p.stockQty - (Number(amount) || 0));

                return (
                  <div key={p.id} className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="truncate max-w-[200px]">{p.name}</span>
                    <span className="font-mono">
                      {p.stockQty} {p.unit} ➔ <strong className="text-emerald-600 dark:text-emerald-400">{newStock} {p.unit}</strong>
                    </span>
                  </div>
                );
              })}
              {selectedProducts.length > 5 && (
                <div className="text-[10px] text-slate-400 italic">
                  + {selectedProducts.length - 5} more items...
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{language === 'hi' ? 'लागू करें' : 'Apply Batch Update'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
