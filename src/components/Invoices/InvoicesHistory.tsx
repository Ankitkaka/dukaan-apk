import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Search,
  Filter,
  Printer,
  Share2,
  XCircle,
  Calendar,
  IndianRupee,
  CheckCircle2,
  Clock,
  User,
  ShoppingBag
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Invoice, PaymentMode } from '../../types';

export const InvoicesHistory: React.FC = () => {
  const {
    invoices,
    cancelInvoice,
    setSelectedInvoiceForModal,
    formatCurrency,
    shopProfile,
    t,
    language,
  } = useShop();

  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<PaymentMode | 'ALL'>('ALL');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY' | 'YESTERDAY'>('ALL');
  const [invoiceToCancel, setInvoiceToCancel] = useState<Invoice | null>(null);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleConfirmCancelInvoice = () => {
    if (!invoiceToCancel) return;
    cancelInvoice(invoiceToCancel.id);
    const num = invoiceToCancel.invoiceNumber;
    setInvoiceToCancel(null);
    setCancelSuccessMsg(language === 'hi' ? `✓ बिल #${num} रद्द कर दिया गया (स्टॉक वापस जोड़ दिया गया)` : `✓ Invoice #${num} cancelled and stock returned`);
    setTimeout(() => setCancelSuccessMsg(null), 3000);
  };

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return invoices.filter((inv) => {
      if (paymentFilter !== 'ALL' && inv.paymentMode !== paymentFilter) return false;

      if (dateFilter === 'TODAY' && !inv.createdAt.startsWith(todayStr)) return false;

      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        (inv.customerPhone && inv.customerPhone.includes(q))
      );
    });
  }, [invoices, searchQuery, paymentFilter, dateFilter, todayStr]);

  const summary = useMemo(() => {
    let totalRevenue = 0;
    let totalProfit = 0;
    filteredInvoices.forEach((inv) => {
      if (inv.status !== 'CANCELLED') {
        totalRevenue += inv.grandTotal;
        totalProfit += inv.netProfit;
      }
    });
    return {
      count: filteredInvoices.length,
      totalRevenue,
      totalProfit,
    };
  }, [filteredInvoices]);

  const handleShareWhatsApp = (inv: Invoice) => {
    const itemsList = inv.items
      .map((it) => `${it.name} x ${it.quantity} ${it.unit} = ₹${it.total}`)
      .join('\n');
    const msg = `*${shopProfile.name} - बिल #${inv.invoiceNumber}*\nदिनांक: ${inv.date}\nग्राहक: ${inv.customerName}\n\n*सामान सूची:*\n${itemsList}\n\n*कुल राशि: ₹${inv.grandTotal}*\nभुगतान: ${inv.paymentMode}\n\nधन्यवाद! 🙏`;
    const cleanPhone = inv.customerPhone ? inv.customerPhone.replace(/\D/g, '') : '';
    const url = cleanPhone
      ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>{t.invoices}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.invoicesSubtitle}</p>
        </div>

        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-3.5 py-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {summary.count} Bills &bull; Revenue:{' '}
            <span className="font-extrabold text-slate-900 dark:text-white">{formatCurrency(summary.totalRevenue)}</span>
          </div>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
            Profit: {formatCurrency(summary.totalProfit)}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={t.searchInvoice}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Payment Mode Filter */}
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value as any)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="ALL">All Payment Modes</option>
            <option value="CASH">Cash (नकद)</option>
            <option value="UPI">UPI / QR Code</option>
            <option value="UDHAAR">Udhaar (उधार)</option>
            <option value="CARD">Card</option>
            <option value="SPLIT">Split</option>
          </select>

          {/* Date Filter */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setDateFilter('ALL')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                dateFilter === 'ALL' ? 'bg-white dark:bg-slate-700 shadow-2xs text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Time
            </button>
            <button
              onClick={() => setDateFilter('TODAY')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                dateFilter === 'TODAY' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Today
            </button>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 uppercase font-semibold">
              <tr>
                <th className="px-4 py-3">{t.invoiceNumber}</th>
                <th className="px-3 py-3">{t.date}</th>
                <th className="px-3 py-3">{t.customer}</th>
                <th className="px-3 py-3 text-center">{t.itemsCount}</th>
                <th className="px-3 py-3 text-center">{t.paymentMode}</th>
                <th className="px-3 py-3 text-right">{t.amount}</th>
                <th className="px-3 py-3 text-right">{t.profit}</th>
                <th className="px-4 py-3 text-right">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 dark:text-slate-500 font-medium">
                    No invoices found.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const isCancelled = inv.status === 'CANCELLED';
                  return (
                    <tr
                      key={inv.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${
                        isCancelled ? 'opacity-50 bg-rose-50/30 dark:bg-rose-950/20' : ''
                      }`}
                    >
                      <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                        {inv.invoiceNumber}
                        {isCancelled && (
                          <span className="ml-1.5 text-[10px] text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-950/60 px-1 py-0.2 rounded font-sans font-bold">
                            CANCELLED
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3 text-slate-500 dark:text-slate-400 font-medium">
                        {inv.date}
                      </td>

                      <td className="px-3 py-3">
                        <div className="font-bold text-slate-800 dark:text-slate-200">{inv.customerName}</div>
                        {inv.customerPhone && (
                          <div className="text-[10px] text-slate-400 dark:text-slate-500">{inv.customerPhone}</div>
                        )}
                      </td>

                      <td className="px-3 py-3 text-center">
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-bold text-[11px]">
                          {inv.items.length}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            inv.paymentMode === 'CASH'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : inv.paymentMode === 'UPI'
                              ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                              : inv.paymentMode === 'UDHAAR'
                              ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                              : 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300'
                          }`}
                        >
                          {inv.paymentMode}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-right font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(inv.grandTotal)}
                      </td>

                      <td className="px-3 py-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                        +{formatCurrency(inv.netProfit)}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedInvoiceForModal(inv)}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3 h-3" />
                            <span>{t.viewPrint}</span>
                          </button>

                          <button
                            onClick={() => handleShareWhatsApp(inv)}
                            className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 transition-colors cursor-pointer"
                            title="Share on WhatsApp"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>

                          {!isCancelled && (
                            <button
                              onClick={() => setInvoiceToCancel(inv)}
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                              title={language === 'hi' ? 'बिल रद्द / वापसी करें' : 'Cancel / Return Bill'}
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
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

      {/* Cancel Invoice Confirmation Modal */}
      {invoiceToCancel && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                  {language === 'hi' ? 'बिल रद्द करें?' : 'Cancel Invoice?'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'hi' ? 'इस बिल का सारा सामान वापस दुकान के स्टॉक में जुड़ जाएगा।' : 'All items in this bill will be returned to inventory stock.'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs space-y-1">
              <div className="font-bold text-slate-900 dark:text-white flex justify-between">
                <span>#{invoiceToCancel.invoiceNumber}</span>
                <span className="text-rose-600 dark:text-rose-400 font-black">{formatCurrency(invoiceToCancel.grandTotal)}</span>
              </div>
              <div className="text-slate-500 dark:text-slate-400 flex justify-between text-[11px]">
                <span>{invoiceToCancel.customerName}</span>
                <span className="font-semibold">{invoiceToCancel.paymentMode}</span>
              </div>
              <div className="text-[10px] text-slate-400 pt-1">
                {invoiceToCancel.items.length} {language === 'hi' ? 'आइटम' : 'Items'} &bull; {invoiceToCancel.date}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setInvoiceToCancel(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                {language === 'hi' ? 'रद्द न करें' : 'Keep Bill'}
              </button>
              <button
                onClick={handleConfirmCancelInvoice}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
              >
                {language === 'hi' ? 'हाँ, बिल रद्द करें' : 'Yes, Cancel Bill'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {cancelSuccessMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-emerald-500 font-bold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{cancelSuccessMsg}</span>
        </div>
      )}
    </div>
  );
};
