import React, { useState } from 'react';
import { X, Plus, Tag, IndianRupee, Layers } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { UnitType } from '../../types';

interface CustomItemModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomItemModal: React.FC<CustomItemModalProps> = ({ isOpen, onClose }) => {
  const { addCustomItem, t, language } = useShop();

  const [name, setName] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [costPrice, setCostPrice] = useState<number | ''>('');
  const [qty, setQty] = useState<number>(1);
  const [unit, setUnit] = useState<UnitType>('pcs');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || Number(price) <= 0) return;

    addCustomItem({
      name: name.trim(),
      price: Number(price),
      costPrice: costPrice !== '' ? Number(costPrice) : Number(price) * 0.8,
      qty: Number(qty) || 1,
      unit: unit,
    });

    setName('');
    setPrice('');
    setCostPrice('');
    setQty(1);
    setUnit('pcs');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">
                {language === 'hi' ? 'खुला / अन्य सामान जोड़ें' : 'Add Custom / Loose Item'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'hi' ? 'बिना इन्वेंट्री सेव किए सीधे बिल में जोड़ें' : 'Add directly to current cart'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {language === 'hi' ? 'सामान का नाम *' : 'Item Description / Name *'}
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder={language === 'hi' ? 'जैसे: मोरपंख, खुला चन्दन, गोटा किनारी, आरती धूप' : 'e.g. Loose Morpankh, Chandan Tika, Pooja Diya'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 dark:text-white bg-white dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'hi' ? 'बिक्री मूल्य (रेट ₹) *' : 'Selling Price (₹) *'}
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="number"
                  step="any"
                  min="0.5"
                  required
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 font-semibold text-slate-900 dark:text-white bg-white dark:bg-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'hi' ? 'खरीद लागत (अनुमानित ₹)' : 'Cost Price (₹ Approx)'}
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="number"
                  step="any"
                  placeholder={price ? (Number(price) * 0.8).toFixed(1) : '0.00'}
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 dark:text-white bg-white dark:bg-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'hi' ? 'मात्रा (Qty)' : 'Quantity'}
              </label>
              <input
                type="number"
                step="any"
                min="0.1"
                required
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 dark:text-white bg-white dark:bg-slate-800 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'hi' ? 'इकाई (Unit)' : 'Unit'}
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitType)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 dark:text-white bg-white dark:bg-slate-800"
              >
                <option value="pcs">{t.units.pcs}</option>
                <option value="pkt">{t.units.pkt}</option>
                <option value="box">{t.units.box}</option>
                <option value="dozen">{t.units.dozen}</option>
                <option value="kg">{t.units.kg}</option>
                <option value="gm">{t.units.gm}</option>
                <option value="ltr">{t.units.ltr}</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'hi' ? 'बिल में जोड़ें' : 'Add to Cart'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
