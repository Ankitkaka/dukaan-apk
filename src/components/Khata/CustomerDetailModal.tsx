import React, { useMemo } from 'react';
import { X, Send, Phone, MapPin, IndianRupee, ArrowDownLeft, ArrowUpRight, Calendar, User, Share2 } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Customer } from '../../types';

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onOpenTransaction: (customer: Customer, type: 'CREDIT_GIVEN' | 'PAYMENT_RECEIVED') => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  isOpen,
  onClose,
  customer,
  onOpenTransaction,
}) => {
  const { khataTransactions, shopProfile, formatCurrency, language } = useShop();

  const customerTransactions = useMemo(() => {
    if (!customer) return [];
    return khataTransactions
      .filter((tx) => tx.customerId === customer.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [khataTransactions, customer]);

  const summary = useMemo(() => {
    let totalCreditGiven = 0;
    let totalPaymentReceived = 0;

    customerTransactions.forEach((tx) => {
      if (tx.type === 'CREDIT_GIVEN') totalCreditGiven += tx.amount;
      else totalPaymentReceived += tx.amount;
    });

    return {
      totalCreditGiven,
      totalPaymentReceived,
    };
  }, [customerTransactions]);

  if (!isOpen || !customer) return null;

  // WhatsApp Reminder message generator
  const sendWhatsAppReminder = () => {
    const text = `नमस्ते ${customer.name} जी, ${shopProfile.name} से आपका बकाया उधार ₹${customer.totalUdhaar} है। कृपया जल्द से जल्द PhonePe/GPay/Paytm (UPI ID: ${shopProfile.upiId}) पर भुगतान करें। धन्यवाद! 🙏`;
    const cleanPhone = customer.phone.replace(/\D/g, '');
    const url = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-900 dark:bg-rose-950 text-white dark:text-rose-200 border border-slate-700 dark:border-rose-800 flex items-center justify-center font-bold text-sm">
              {customer.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">{customer.name}</h3>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                  {customer.phone}
                </span>
                {customer.address && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                    {customer.address}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balance Card & Quick Actions */}
        <div className="p-6 bg-slate-900 dark:bg-slate-950 text-white flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
          <div>
            <div className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
              {language === 'hi' ? 'वर्तमान बकाया उधार (Pending Due)' : 'Current Balance Due'}
            </div>
            <div className="text-2xl font-black text-rose-400 mt-1">
              {formatCurrency(customer.totalUdhaar)}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Limit: {formatCurrency(customer.creditLimit)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {customer.totalUdhaar > 0 && (
              <button
                onClick={sendWhatsAppReminder}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'तगादा भेजें (WhatsApp)' : 'Send Reminder'}</span>
              </button>
            )}
            <button
              onClick={() => onOpenTransaction(customer, 'PAYMENT_RECEIVED')}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <span>+ {language === 'hi' ? 'जमा (Payment)' : 'Got Payment'}</span>
            </button>
            <button
              onClick={() => onOpenTransaction(customer, 'CREDIT_GIVEN')}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <span>+ {language === 'hi' ? 'उधार (Credit)' : 'Gave Credit'}</span>
            </button>
          </div>
        </div>

        {/* Ledger Transaction History */}
        <div className="p-6 overflow-y-auto flex-1 space-y-3 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 pb-2 border-b border-slate-100 dark:border-slate-800">
            <span>{language === 'hi' ? 'खाता पासबुक / लेन-देन' : 'Ledger Entries'} ({customerTransactions.length})</span>
            <div className="flex items-center gap-3">
              <span className="text-rose-600 dark:text-rose-400">Total Given: {formatCurrency(summary.totalCreditGiven)}</span>
              <span className="text-emerald-600 dark:text-emerald-400">Total Got: {formatCurrency(summary.totalPaymentReceived)}</span>
            </div>
          </div>

          {customerTransactions.length === 0 ? (
            <div className="py-10 text-center text-slate-400 dark:text-slate-500 text-xs">
              No transactions recorded for this customer yet.
            </div>
          ) : (
            customerTransactions.map((tx) => {
              const isCreditGiven = tx.type === 'CREDIT_GIVEN';
              return (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isCreditGiven
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                          : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {isCreditGiven ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowDownLeft className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {isCreditGiven
                          ? language === 'hi'
                            ? 'उधार दिया (Credit Given)'
                            : 'Credit Given'
                          : language === 'hi'
                          ? `रुपये प्राप्त हुए (${tx.paymentMode || 'Cash'})`
                          : `Payment Received (${tx.paymentMode || 'Cash'})`}
                      </div>
                      {tx.note && <div className="text-slate-600 dark:text-slate-300 mt-0.5">{tx.note}</div>}
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3" />
                        <span>{tx.date}</span>
                        {tx.invoiceId && <span>&bull; Bill: {tx.invoiceId}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`text-sm font-black ${
                        isCreditGiven ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {isCreditGiven ? '+' : '-'} {formatCurrency(tx.amount)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
