import React, { useState } from 'react';
import { X, PlusCircle, CheckCircle, IndianRupee, CreditCard, Banknote, QrCode } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Customer, KhataType } from '../../types';

interface KhataTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  initialType?: KhataType;
}

export const KhataTransactionModal: React.FC<KhataTransactionModalProps> = ({
  isOpen,
  onClose,
  customer,
  initialType = 'PAYMENT_RECEIVED',
}) => {
  const { addKhataCredit, addKhataPayment, t, language, formatCurrency } = useShop();

  const [type, setType] = useState<KhataType>(initialType);
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'UPI' | 'BANK'>('CASH');
  const [note, setNote] = useState('');

  if (!isOpen || !customer) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    const numAmount = Number(amount);

    if (type === 'CREDIT_GIVEN') {
      addKhataCredit(customer.id, numAmount, note || 'उधार माल दिया');
    } else {
      addKhataPayment(customer.id, numAmount, paymentMode, note || `Payment received via ${paymentMode}`);
    }

    setAmount('');
    setNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">{customer.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current Due: <span className="font-bold text-rose-600 dark:text-rose-400">{formatCurrency(customer.totalUdhaar)}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Type Toggle: Udhaar Diya vs Jama Kiya */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setType('PAYMENT_RECEIVED')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                type === 'PAYMENT_RECEIVED'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'जमा किया (Got Paid)' : 'Got Payment'}</span>
            </button>

            <button
              type="button"
              onClick={() => setType('CREDIT_GIVEN')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                type === 'CREDIT_GIVEN'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'उधार दिया (Gave Credit)' : 'Gave Credit'}</span>
            </button>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {language === 'hi' ? 'रकम (Amount ₹) *' : 'Amount (₹) *'}
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="number"
                step="any"
                min="1"
                required
                autoFocus
                placeholder="0.00"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value === '' ? '' : Number(e.target.value))
                }
                className="w-full pl-9 pr-3 py-2 text-base font-extrabold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
              />
            </div>
          </div>

          {/* Payment Mode (If payment received) */}
          {type === 'PAYMENT_RECEIVED' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.paymentMode}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode('CASH')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                    paymentMode === 'CASH'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>Cash</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('UPI')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                    paymentMode === 'UPI'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 text-indigo-800 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>UPI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('BANK')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                    paymentMode === 'BANK'
                      ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-600 text-purple-800 dark:text-purple-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Bank</span>
                </button>
              </div>
            </div>
          )}

          {/* Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {language === 'hi' ? 'विवरण / टिप्पणी (वैकल्पिक)' : 'Notes / Description (Optional)'}
            </label>
            <input
              type="text"
              placeholder={
                type === 'CREDIT_GIVEN'
                  ? language === 'hi'
                    ? 'जैसे: राशन बिल, तेल, चीनी'
                    : 'e.g. Grocery items, Sugar & Tea'
                  : language === 'hi'
                  ? 'जैसे: PhonePe से प्राप्त, नकद दिया'
                  : 'e.g. Paid via UPI'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              className={`px-5 py-2 rounded-lg text-white text-sm font-bold shadow-sm transition-colors cursor-pointer ${
                type === 'PAYMENT_RECEIVED'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {language === 'hi' ? 'खाते में जोड़ें' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
