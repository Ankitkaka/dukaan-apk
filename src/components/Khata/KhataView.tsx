import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  UserPlus,
  Phone,
  Send,
  PlusCircle,
  CheckCircle,
  AlertCircle,
  Eye,
  IndianRupee,
  Calendar,
  Users,
  Sparkles,
  TrendingDown
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Customer, KhataType } from '../../types';
import { QuickCustomerModal } from '../POS/QuickCustomerModal';
import { KhataTransactionModal } from './KhataTransactionModal';
import { CustomerDetailModal } from './CustomerDetailModal';

export const KhataView: React.FC = () => {
  const {
    customers,
    totalUdhaarBalance,
    khataTransactions,
    shopProfile,
    formatCurrency,
    t,
    language,
  } = useShop();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'WITH_BALANCE' | 'ZERO_BALANCE'>('WITH_BALANCE');

  // Modals state
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [selectedCustomerForDetail, setSelectedCustomerForDetail] = useState<Customer | null>(null);
  const [selectedCustomerForTx, setSelectedCustomerForTx] = useState<Customer | null>(null);
  const [txModalType, setTxModalType] = useState<KhataType>('PAYMENT_RECEIVED');

  // Aggregated Stats
  const khataStats = useMemo(() => {
    const withDue = customers.filter((c) => c.totalUdhaar > 0);
    const thisMonth = new Date().toISOString().substring(0, 7);
    const thisMonthPayments = khataTransactions
      .filter((tx) => tx.type === 'PAYMENT_RECEIVED' && tx.date.startsWith(thisMonth))
      .reduce((sum, tx) => sum + tx.amount, 0);

    return {
      totalUdhaar: totalUdhaarBalance,
      customersWithDueCount: withDue.length,
      totalCustomers: customers.length,
      receivedThisMonth: thisMonthPayments,
    };
  }, [customers, totalUdhaarBalance, khataTransactions]);

  // Filtered Customers
  const filteredCustomers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return customers.filter((c) => {
      if (filterType === 'WITH_BALANCE' && c.totalUdhaar <= 0) return false;
      if (filterType === 'ZERO_BALANCE' && c.totalUdhaar > 0) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.address && c.address.toLowerCase().includes(q))
      );
    });
  }, [customers, searchQuery, filterType]);

  const handleOpenTransaction = (customer: Customer, type: KhataType) => {
    setSelectedCustomerForTx(customer);
    setTxModalType(type);
  };

  const handleSendReminder = (customer: Customer) => {
    const text = language === 'hi'
      ? `नमस्ते ${customer.name} जी, ${shopProfile.name} से आपका बकाया उधार ₹${customer.totalUdhaar} है। कृपया जल्द से जल्द PhonePe/GPay (UPI: ${shopProfile.upiId}) पर भुगतान करें। धन्यवाद! 🙏`
      : `Dear ${customer.name}, your outstanding balance at ${shopProfile.name} is ₹${customer.totalUdhaar}. Please pay via UPI (${shopProfile.upiId}). Thank you! 🙏`;
    const cleanPhone = customer.phone.replace(/\D/g, '');
    const url = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-rose-600 dark:text-rose-400" />
            <span>{t.khata}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.khataSubtitle}</p>
        </div>

        <button
          onClick={() => setIsAddCustomerOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-rose-600 hover:bg-slate-800 dark:hover:bg-rose-500 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-emerald-400 dark:text-white" />
          <span>{t.addCustomer}</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.totalUdhaarToCollect}
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
            {formatCurrency(khataStats.totalUdhaar)}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
            {khataStats.customersWithDueCount} Customers have balance due
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.receivedThisMonth}
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(khataStats.receivedThisMonth)}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Recovered in this calendar month</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Total Khata Customers
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {khataStats.totalCustomers}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Registered accounts in ledger</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={t.searchCustomer}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
          <button
            onClick={() => setFilterType('WITH_BALANCE')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              filterType === 'WITH_BALANCE'
                ? 'bg-rose-600 text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {language === 'hi' ? 'उधार बाकी वाले' : 'Due Balance'} ({khataStats.customersWithDueCount})
          </button>
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              filterType === 'ALL'
                ? 'bg-white dark:bg-slate-700 shadow-2xs text-slate-900 dark:text-white font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {language === 'hi' ? 'सभी ग्राहक' : 'All Customers'} ({customers.length})
          </button>
          <button
            onClick={() => setFilterType('ZERO_BALANCE')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              filterType === 'ZERO_BALANCE'
                ? 'bg-emerald-600 text-white shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {language === 'hi' ? 'हिसाब चुकता (0)' : 'Zero Balance'}
          </button>
        </div>
      </div>

      {/* Customer List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredCustomers.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold">{t.noUdhaarRecords}</p>
          </div>
        ) : (
          filteredCustomers.map((customer) => {
            const hasDue = customer.totalUdhaar > 0;
            return (
              <div
                key={customer.id}
                className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">{customer.name}</h4>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="flex items-center gap-1 font-mono">
                        <Phone className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                        {customer.phone}
                      </span>
                      {customer.address && (
                        <span className="truncate max-w-[160px] text-[11px] text-slate-400 dark:text-slate-500">
                          &bull; {customer.address}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">
                      {t.currentBalance}
                    </div>
                    <div
                      className={`text-base font-black ${
                        hasDue ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {formatCurrency(customer.totalUdhaar)}
                    </div>
                  </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => setSelectedCustomerForDetail(customer)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>{t.viewLedger}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {hasDue && (
                      <button
                        onClick={() => handleSendReminder(customer)}
                        className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition-colors cursor-pointer"
                        title="Send WhatsApp Reminder"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => handleOpenTransaction(customer, 'PAYMENT_RECEIVED')}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                    >
                      {t.receivePayment}
                    </button>

                    <button
                      onClick={() => handleOpenTransaction(customer, 'CREDIT_GIVEN')}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                    >
                      {t.giveCredit}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modals */}
      <QuickCustomerModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        onCustomerCreated={() => {}}
      />

      <KhataTransactionModal
        isOpen={selectedCustomerForTx !== null}
        onClose={() => setSelectedCustomerForTx(null)}
        customer={selectedCustomerForTx}
        initialType={txModalType}
      />

      <CustomerDetailModal
        isOpen={selectedCustomerForDetail !== null}
        onClose={() => setSelectedCustomerForDetail(null)}
        customer={selectedCustomerForDetail}
        onOpenTransaction={(cust, type) => {
          setSelectedCustomerForDetail(null);
          handleOpenTransaction(cust, type);
        }}
      />
    </div>
  );
};
