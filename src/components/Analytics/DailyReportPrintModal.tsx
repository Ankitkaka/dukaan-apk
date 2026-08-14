import React, { useState, useMemo, useRef } from 'react';
import {
  X,
  Printer,
  Calendar,
  IndianRupee,
  TrendingUp,
  Receipt,
  Download,
  CheckCircle2,
  FileText,
  Building2,
  Phone,
  MapPin,
  Sparkles
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Invoice, Expense } from '../../types';

interface DailyReportPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DailyReportPrintModal: React.FC<DailyReportPrintModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    shopProfile,
    invoices,
    expenses,
    khataTransactions,
    dailyGalla,
    formatCurrency,
    language,
    t,
  } = useShop();

  const todayIso = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);

  const printableAreaRef = useRef<HTMLDivElement>(null);

  // Filter invoices for the chosen date
  const dayInvoices = useMemo(() => {
    return invoices.filter(
      (inv) =>
        inv.status !== 'CANCELLED' &&
        (inv.createdAt.startsWith(selectedDate) || inv.createdAt.includes(selectedDate))
    );
  }, [invoices, selectedDate]);

  // Filter expenses for the chosen date
  const dayExpenses = useMemo(() => {
    return expenses.filter((exp) => exp.date === selectedDate);
  }, [expenses, selectedDate]);

  // Filter Khata payments received for the chosen date
  const dayKhataCollections = useMemo(() => {
    return khataTransactions.filter(
      (tx) =>
        tx.type === 'PAYMENT_RECEIVED' &&
        (tx.date === selectedDate || tx.createdAt?.startsWith(selectedDate))
    );
  }, [khataTransactions, selectedDate]);

  // Computed Financial Metrics
  const summary = useMemo(() => {
    let totalSales = 0;
    let totalCost = 0;
    let totalTax = 0;
    let totalDiscount = 0;

    let cashSales = 0;
    let upiSales = 0;
    let cardSales = 0;
    let udhaarSales = 0;

    const itemSalesMap: Record<string, { name: string; qty: number; unit: string; revenue: number; profit: number }> = {};

    dayInvoices.forEach((inv) => {
      totalSales += inv.grandTotal;
      totalCost += inv.totalCost;
      totalTax += inv.totalTax;
      totalDiscount += inv.totalDiscount;

      if (inv.paymentMode === 'CASH') cashSales += inv.grandTotal;
      else if (inv.paymentMode === 'UPI') upiSales += inv.grandTotal;
      else if (inv.paymentMode === 'CARD') cardSales += inv.grandTotal;
      else if (inv.paymentMode === 'UDHAAR') udhaarSales += inv.grandTotal;
      else if (inv.paymentMode === 'SPLIT' && inv.paymentBreakdown) {
        cashSales += inv.paymentBreakdown.cash || 0;
        upiSales += inv.paymentBreakdown.upi || 0;
        cardSales += inv.paymentBreakdown.card || 0;
        udhaarSales += inv.paymentBreakdown.udhaar || 0;
      }

      // Aggregate item sales
      inv.items.forEach((it) => {
        if (!itemSalesMap[it.name]) {
          itemSalesMap[it.name] = {
            name: it.name,
            qty: 0,
            unit: it.unit,
            revenue: 0,
            profit: 0,
          };
        }
        itemSalesMap[it.name].qty += it.quantity;
        itemSalesMap[it.name].revenue += it.total;
        itemSalesMap[it.name].profit += it.total - it.costPrice * it.quantity;
      });
    });

    const grossProfit = totalSales - totalCost;
    const totalExpensesAmount = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = grossProfit - totalExpensesAmount;
    const netMarginPercent = totalSales > 0 ? (netProfit / totalSales) * 100 : 0;
    const avgTicket = dayInvoices.length > 0 ? totalSales / dayInvoices.length : 0;

    const cashUdhaarIn = dayKhataCollections
      .filter((k) => k.paymentMode === 'CASH')
      .reduce((sum, k) => sum + k.amount, 0);

    const upiUdhaarIn = dayKhataCollections
      .filter((k) => k.paymentMode === 'UPI' || k.paymentMode === 'BANK')
      .reduce((sum, k) => sum + k.amount, 0);

    const cashExpensesAmount = dayExpenses
      .filter((e) => e.paymentMode === 'CASH')
      .reduce((sum, e) => sum + e.amount, 0);

    const topItems = Object.values(itemSalesMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    return {
      totalSales,
      totalCost,
      totalTax,
      totalDiscount,
      grossProfit,
      totalExpensesAmount,
      cashExpensesAmount,
      netProfit,
      netMarginPercent,
      avgTicket,
      invoicesCount: dayInvoices.length,
      cashSales,
      upiSales,
      cardSales,
      udhaarSales,
      cashUdhaarIn,
      upiUdhaarIn,
      topItems,
    };
  }, [dayInvoices, dayExpenses, dayKhataCollections]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportText = () => {
    const reportText = `====================================================
${shopProfile.name} - DAILY FINANCIAL & AUDIT REPORT
Tagline: ${shopProfile.tagline}
Address: ${shopProfile.address} | Phone: ${shopProfile.phone}
Date: ${selectedDate} | Generated: ${new Date().toLocaleString('en-IN')}
====================================================

1. EXECUTIVE FINANCIAL SUMMARY:
- Total Gross Sales: ${formatCurrency(summary.totalSales)}
- Total Invoices Generated: ${summary.invoicesCount}
- Cost of Goods Sold (COGS): ${formatCurrency(summary.totalCost)}
- Gross Merchandise Margin: ${formatCurrency(summary.grossProfit)}
- Total Daily Operational Expenses: ${formatCurrency(summary.totalExpensesAmount)}
- NET DAILY PROFIT: ${formatCurrency(summary.netProfit)} (${summary.netMarginPercent.toFixed(1)}% Net Margin)
- Average Bill Value: ${formatCurrency(summary.avgTicket)}

2. PAYMENT COLLECTIONS BREAKDOWN:
- Physical Cash Sales: ${formatCurrency(summary.cashSales)}
- UPI / Digital Sales: ${formatCurrency(summary.upiSales)}
- Card Transactions: ${formatCurrency(summary.cardSales)}
- Udhaar / Customer Credit Given: ${formatCurrency(summary.udhaarSales)}
- Past Udhaar Recovered Today: ${formatCurrency(summary.cashUdhaarIn + summary.upiUdhaarIn)}

3. OPERATIONAL EXPENSES (${dayExpenses.length} entries):
${dayExpenses.map((e, idx) => `  ${idx + 1}. [${e.category}] ${e.title} - ${formatCurrency(e.amount)} (${e.paymentMode})`).join('\n')}

4. TOP SELLING PRODUCTS TODAY:
${summary.topItems.map((item, idx) => `  ${idx + 1}. ${item.name} | Sold: ${item.qty} ${item.unit} | Revenue: ${formatCurrency(item.revenue)}`).join('\n')}

Audited & Verified By: ${shopProfile.ownerName}
====================================================`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Daily_Report_${selectedDate}_${shopProfile.name.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formattedSelectedDate = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      
      {/* Print Specific CSS to ensure clean A4 / Letter PDF export */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #daily-report-printable, #daily-report-printable * {
            visibility: visible;
          }
          #daily-report-printable {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top Modal Controls (Hidden in Print) */}
        <div className="no-print flex items-center justify-between px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                {language === 'hi' ? 'दैनिक बिक्री, खर्च व लाभ रिपोर्ट (Daily PDF Report)' : 'Daily Sales, Expenses & Profit Report'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'hi'
                  ? 'प्रिंट या स्वच्छ PDF के रूप में सहेजें (Clean, Print-Friendly Format)'
                  : 'Print or export clean store audit report for accounting and tax records'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            />

            <button
              onClick={handleExportText}
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
              title="Download Text Summary"
            >
              <Download className="w-3.5 h-3.5" />
              <span>TXT</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'प्रिंट / सेव PDF' : 'Print / Save PDF'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100 dark:bg-slate-950">
          
          <div
            id="daily-report-printable"
            ref={printableAreaRef}
            className="max-w-3xl mx-auto bg-white text-slate-900 p-8 sm:p-10 rounded-2xl shadow-md border border-slate-200 print:shadow-none print:border-none print:p-0 space-y-6"
          >
            {/* 1. Header & Letterhead */}
            <div className="border-b-2 border-slate-900 pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 uppercase">
                  {shopProfile.name}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-0.5">
                  {shopProfile.tagline}
                </div>
                <div className="text-[11px] text-slate-600 mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
                  <span>📍 {shopProfile.address}</span>
                  <span>📞 {shopProfile.phone}</span>
                  {shopProfile.gstNumber && <span>🏛️ GSTIN: {shopProfile.gstNumber}</span>}
                </div>
              </div>

              <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200">
                <span className="inline-block px-3 py-1 bg-slate-900 text-white font-extrabold text-xs uppercase tracking-wider rounded-md">
                  Daily Audit Report
                </span>
                <div className="text-xs font-black text-slate-800 mt-1.5">
                  {formattedSelectedDate}
                </div>
                <div className="text-[10px] text-slate-500">
                  Generated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>

            {/* 2. Executive KPI Grid */}
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                1. Daily Financial Highlights (दैनिक व्यापार सार)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Gross Sales (बिक्री)</div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">
                    {formatCurrency(summary.totalSales)}
                  </div>
                  <div className="text-[10px] text-slate-600 font-medium">
                    {summary.invoicesCount} Invoices
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80">
                  <div className="text-[10px] uppercase font-bold text-slate-500">COGS (खरीद लागत)</div>
                  <div className="text-lg font-black text-slate-800 mt-0.5">
                    {formatCurrency(summary.totalCost)}
                  </div>
                  <div className="text-[10px] text-slate-600 font-medium">
                    Gross: {formatCurrency(summary.grossProfit)}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Expenses (खर्चे)</div>
                  <div className="text-lg font-black text-rose-700 mt-0.5">
                    {formatCurrency(summary.totalExpensesAmount)}
                  </div>
                  <div className="text-[10px] text-slate-600 font-medium">
                    {dayExpenses.length} Expense items
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border-2 border-emerald-600 bg-emerald-50/70">
                  <div className="text-[10px] uppercase font-extrabold text-emerald-900">Net Profit (शुद्ध लाभ)</div>
                  <div className="text-lg font-black text-emerald-800 mt-0.5">
                    {formatCurrency(summary.netProfit)}
                  </div>
                  <div className="text-[10px] font-extrabold text-emerald-700">
                    {summary.netMarginPercent.toFixed(1)}% Net Margin
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Payment Collections Matrix */}
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                2. Payment Mode Inflow Breakdown (भुगतान संग्रह)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-lg border border-slate-200 flex justify-between items-center">
                  <span className="font-bold text-slate-700">💵 Cash (नकद):</span>
                  <span className="font-extrabold text-slate-900">{formatCurrency(summary.cashSales)}</span>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-200 flex justify-between items-center">
                  <span className="font-bold text-slate-700">📱 UPI / QR:</span>
                  <span className="font-extrabold text-slate-900">{formatCurrency(summary.upiSales)}</span>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-200 flex justify-between items-center">
                  <span className="font-bold text-slate-700">💳 Card:</span>
                  <span className="font-extrabold text-slate-900">{formatCurrency(summary.cardSales)}</span>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-200 flex justify-between items-center">
                  <span className="font-bold text-slate-700">📖 Udhaar Given:</span>
                  <span className="font-extrabold text-rose-700">{formatCurrency(summary.udhaarSales)}</span>
                </div>
              </div>

              {(summary.cashUdhaarIn > 0 || summary.upiUdhaarIn > 0) && (
                <div className="mt-2 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between text-emerald-900">
                  <span className="font-bold">✓ Past Customer Khata Payments Recovered Today:</span>
                  <span className="font-extrabold font-mono">
                    Cash: {formatCurrency(summary.cashUdhaarIn)} | UPI: {formatCurrency(summary.upiUdhaarIn)}
                  </span>
                </div>
              )}
            </div>

            {/* 4. Itemized Operational Expenses */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  3. Itemized Expenses (दैनिक खर्चे सूची)
                </span>
                <span className="text-xs font-bold text-slate-700">
                  Total: {formatCurrency(summary.totalExpensesAmount)}
                </span>
              </div>

              {dayExpenses.length === 0 ? (
                <div className="p-3 text-center rounded-lg border border-slate-100 bg-slate-50 text-xs text-slate-500 italic">
                  No operational expenses recorded for this date.
                </div>
              ) : (
                <table className="w-full text-left text-xs border-collapse border border-slate-200">
                  <thead className="bg-slate-100 text-[10px] font-extrabold uppercase text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">Expense Title</th>
                      <th className="py-2 px-3">Category</th>
                      <th className="py-2 px-3">Payment Mode</th>
                      <th className="py-2 px-3">Paid To / Recipient</th>
                      <th className="py-2 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {dayExpenses.map((exp, idx) => (
                      <tr key={exp.id}>
                        <td className="py-1.5 px-3 text-slate-500">{idx + 1}</td>
                        <td className="py-1.5 px-3 font-bold text-slate-900">{exp.title}</td>
                        <td className="py-1.5 px-3 text-slate-600 text-[11px]">{exp.category}</td>
                        <td className="py-1.5 px-3 text-slate-700">{exp.paymentMode}</td>
                        <td className="py-1.5 px-3 text-slate-600">{exp.paidTo || '-'}</td>
                        <td className="py-1.5 px-3 text-right font-extrabold text-slate-900">
                          {formatCurrency(exp.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* 5. Top Sold Deity Items Today */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  4. Top Sold Laddu Gopal Poshak, Mukut & Puja Items
                </span>
                <span className="text-xs font-bold text-slate-700">
                  {summary.topItems.length} Products Sold
                </span>
              </div>

              {summary.topItems.length === 0 ? (
                <div className="p-3 text-center rounded-lg border border-slate-100 bg-slate-50 text-xs text-slate-500 italic">
                  No products billed on this date.
                </div>
              ) : (
                <table className="w-full text-left text-xs border-collapse border border-slate-200">
                  <thead className="bg-slate-100 text-[10px] font-extrabold uppercase text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">Product Name</th>
                      <th className="py-2 px-3 text-center">Qty Sold</th>
                      <th className="py-2 px-3 text-right">Revenue (₹)</th>
                      <th className="py-2 px-3 text-right">Gross Profit (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {summary.topItems.map((item, idx) => (
                      <tr key={item.name}>
                        <td className="py-1.5 px-3 text-slate-500">{idx + 1}</td>
                        <td className="py-1.5 px-3 font-bold text-slate-900">{item.name}</td>
                        <td className="py-1.5 px-3 text-center font-bold text-slate-800">
                          {item.qty} {item.unit}
                        </td>
                        <td className="py-1.5 px-3 text-right font-extrabold text-slate-900">
                          {formatCurrency(item.revenue)}
                        </td>
                        <td className="py-1.5 px-3 text-right font-extrabold text-emerald-700">
                          {formatCurrency(item.profit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* 6. Sign-off & Store Owner Audit Signature Block */}
            <div className="pt-8 border-t border-slate-300 grid grid-cols-2 gap-8 text-xs text-slate-700">
              <div>
                <div className="text-[11px] font-bold text-slate-500 uppercase">Cashier / Staff Sign</div>
                <div className="mt-8 border-t border-dashed border-slate-400 pt-1 text-slate-600">
                  Counter Operator
                </div>
              </div>

              <div className="text-right">
                <div className="text-[11px] font-bold text-slate-500 uppercase">
                  Audited & Verified by (दुकानदार हस्ताक्षर)
                </div>
                <div className="mt-8 border-t border-dashed border-slate-400 pt-1 font-bold text-slate-900">
                  {shopProfile.ownerName} (Owner)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Footer (Hidden in Print) */}
        <div className="no-print px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/60 flex items-center justify-between text-xs shrink-0">
          <span className="text-slate-500 dark:text-slate-400">
            Tip: Press <kbd className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded font-mono text-[10px]">Ctrl+P</kbd> or <kbd className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded font-mono text-[10px]">Cmd+P</kbd> to save directly as PDF.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 font-bold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {language === 'hi' ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
