import React, { useState } from 'react';
import { X, Wallet, IndianRupee, Plus } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { ExpenseCategory } from '../../types';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ isOpen, onClose }) => {
  const { addExpense, t, language } = useShop();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [category, setCategory] = useState<ExpenseCategory>('TEA_SNACKS');
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'UPI' | 'BANK'>('CASH');
  const [note, setNote] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount || Number(amount) <= 0) return;

    addExpense({
      title: title.trim(),
      amount: Number(amount),
      category,
      paymentMode,
      date: new Date().toISOString().split('T')[0],
      note: note.trim() || undefined,
      receiptNumber: receiptNumber.trim() || undefined,
    });

    setTitle('');
    setAmount('');
    setNote('');
    setReceiptNumber('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">{t.logExpense}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'hi' ? 'दुकान का दैनिक खर्च दर्ज करें' : 'Record shop operational cost'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {language === 'hi' ? 'खर्चे का विवरण *' : 'Expense Title *'}
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder={language === 'hi' ? 'जैसे: चाय व समोसा, बिजली बिल, माल भाड़ा' : 'e.g. Tea & Snacks, Electricity'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'hi' ? 'रकम (₹) *' : 'Amount (₹) *'}
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="number"
                  step="any"
                  min="1"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-full pl-8 pr-3 py-2 text-sm font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.expenseCategory}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-900 dark:text-white bg-white dark:bg-slate-800 cursor-pointer"
              >
                <option value="TEA_SNACKS">{t.expenseCategories.TEA_SNACKS}</option>
                <option value="RENT">{t.expenseCategories.RENT}</option>
                <option value="ELECTRICITY">{t.expenseCategories.ELECTRICITY}</option>
                <option value="SALARY">{t.expenseCategories.SALARY}</option>
                <option value="TRANSPORT">{t.expenseCategories.TRANSPORT}</option>
                <option value="PACKAGING">{t.expenseCategories.PACKAGING}</option>
                <option value="MAINTENANCE">{t.expenseCategories.MAINTENANCE}</option>
                <option value="PURCHASE">{t.expenseCategories.PURCHASE}</option>
                <option value="OTHER">{t.expenseCategories.OTHER}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t.paidVia}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMode('CASH')}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  paymentMode === 'CASH'
                    ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-600 text-amber-900 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Cash (नकद)
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('UPI')}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  paymentMode === 'UPI'
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 text-indigo-900 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                UPI (ऑनलाइन)
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('BANK')}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  paymentMode === 'BANK'
                    ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-600 text-purple-900 dark:text-purple-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Bank
              </button>
            </div>
            {paymentMode === 'CASH' && (
              <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-1">
                * Note: Cash expenses will be automatically deducted from today&apos;s Galla register.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {language === 'hi' ? 'बिल / रसीद नं. (वैकल्पिक)' : 'Receipt / Bill Ref (Optional)'}
            </label>
            <input
              type="text"
              placeholder="e.g. REC-9948"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors cursor-pointer"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold shadow-sm transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'hi' ? 'खर्चा जोड़ें' : 'Save Expense'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
