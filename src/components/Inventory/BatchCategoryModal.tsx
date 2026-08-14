import React, { useState } from 'react';
import { X, Tag, Check, Layers } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Product, ProductCategory } from '../../types';

interface BatchCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProducts: Product[];
  onComplete: () => void;
}

export const BatchCategoryModal: React.FC<BatchCategoryModalProps> = ({
  isOpen,
  onClose,
  selectedProducts,
  onComplete,
}) => {
  const { bulkUpdateProductsCategory, language, t } = useShop();
  const [newCategory, setNewCategory] = useState<ProductCategory>('POSHAK_DRESS');

  if (!isOpen || selectedProducts.length === 0) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productIds = selectedProducts.map((p) => p.id);
    bulkUpdateProductsCategory(productIds, newCategory);
    onComplete();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-850 dark:bg-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                {language === 'hi' ? 'कैटेगरी बदलें' : 'Change Category in Bulk'}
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
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {language === 'hi' ? 'नई कैटेगरी चुनें' : 'Select Target Category'}
            </label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
              className="w-full px-3.5 py-2.5 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-750 text-xs space-y-1.5">
            <div className="font-bold text-slate-700 dark:text-slate-300">
              {language === 'hi' ? 'चुने गए आइटम:' : 'Selected Products to Reclassify:'}
            </div>
            <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
              {selectedProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="truncate max-w-[220px]">{p.name}</span>
                  <span className="text-[10px] bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">
                    {t.categories[p.category] || p.category}
                  </span>
                </div>
              ))}
            </div>
          </div>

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
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{language === 'hi' ? 'कैटेगरी अपडेट करें' : 'Update Category'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
