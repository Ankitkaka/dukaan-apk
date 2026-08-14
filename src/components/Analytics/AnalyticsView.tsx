import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  IndianRupee,
  Receipt,
  PieChart as PieIcon,
  ShoppingBag,
  Award,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Layers,
  Printer,
  FileText,
  Download
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { useShop } from '../../context/ShopContext';
import { DailyReportPrintModal } from './DailyReportPrintModal';

export const AnalyticsView: React.FC = () => {
  const { invoices, expenses, formatCurrency, t, language } = useShop();
  const [isDailyReportModalOpen, setIsDailyReportModalOpen] = useState(false);

  const financialSummary = useMemo(() => {
    let totalSales = 0;
    let totalCost = 0;
    let totalTax = 0;
    let totalDiscount = 0;

    const validInvoices = invoices.filter((i) => i.status !== 'CANCELLED');

    validInvoices.forEach((inv) => {
      totalSales += inv.grandTotal;
      totalCost += inv.totalCost;
      totalTax += inv.totalTax;
      totalDiscount += inv.totalDiscount;
    });

    const grossProfit = totalSales - totalCost;
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = grossProfit - totalExpenses;
    const netMarginPercent = totalSales > 0 ? (netProfit / totalSales) * 100 : 0;
    const avgBill = validInvoices.length > 0 ? totalSales / validInvoices.length : 0;

    return {
      totalSales,
      totalCost,
      grossProfit,
      totalExpenses,
      netProfit,
      netMarginPercent,
      invoicesCount: validInvoices.length,
      avgBill,
    };
  }, [invoices, expenses]);

  // Payment Breakdown Data for Pie Chart
  const paymentBreakdownData = useMemo(() => {
    const validInvoices = invoices.filter((i) => i.status !== 'CANCELLED');
    const map: Record<string, number> = {
      Cash: 0,
      UPI: 0,
      Udhaar: 0,
      Card: 0,
    };

    validInvoices.forEach((inv) => {
      if (inv.paymentMode === 'CASH') map.Cash += inv.grandTotal;
      else if (inv.paymentMode === 'UPI') map.UPI += inv.grandTotal;
      else if (inv.paymentMode === 'UDHAAR') map.Udhaar += inv.grandTotal;
      else if (inv.paymentMode === 'CARD') map.Card += inv.grandTotal;
      else if (inv.paymentMode === 'SPLIT' && inv.paymentBreakdown) {
        map.Cash += inv.paymentBreakdown.cash || 0;
        map.UPI += inv.paymentBreakdown.upi || 0;
        map.Udhaar += inv.paymentBreakdown.udhaar || 0;
        map.Card += inv.paymentBreakdown.card || 0;
      }
    });

    return [
      { name: 'Cash (नकद)', value: map.Cash, color: '#10B981' },
      { name: 'UPI (QR/Online)', value: map.UPI, color: '#6366F1' },
      { name: 'Udhaar (खाता)', value: map.Udhaar, color: '#F43F5E' },
      { name: 'Card', value: map.Card, color: '#A855F7' },
    ].filter((item) => item.value > 0);
  }, [invoices]);

  // Top Selling Items
  const topSellingItems = useMemo(() => {
    const validInvoices = invoices.filter((i) => i.status !== 'CANCELLED');
    const map: Record<string, { name: string; qty: number; revenue: number; unit: string }> = {};

    validInvoices.forEach((inv) => {
      inv.items.forEach((it) => {
        if (!map[it.name]) {
          map[it.name] = { name: it.name, qty: 0, revenue: 0, unit: it.unit };
        }
        map[it.name].qty += it.quantity;
        map[it.name].revenue += it.total;
      });
    });

    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [invoices]);

  // Daily Sales trend data for BarChart
  const salesTrendData = useMemo(() => {
    const validInvoices = invoices.filter((i) => i.status !== 'CANCELLED');
    const dayMap: Record<string, { date: string; sales: number; profit: number }> = {};

    validInvoices.forEach((inv) => {
      const day = inv.createdAt.split('T')[0] || 'Recent';
      if (!dayMap[day]) {
        dayMap[day] = { date: day.substring(5), sales: 0, profit: 0 };
      }
      dayMap[day].sales += inv.grandTotal;
      dayMap[day].profit += inv.netProfit;
    });

    return Object.values(dayMap);
  }, [invoices]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-5">
      {/* Top Header with Report Print Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>{t.reports}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.reportsSubtitle}</p>
        </div>

        <button
          onClick={() => setIsDailyReportModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md hover:shadow-lg transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>
            {language === 'hi'
              ? 'दैनिक बिक्री, खर्च व लाभ PDF रिपोर्ट'
              : 'Daily Sales, Expenses & Profit PDF Report'}
          </span>
        </button>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.grossSales}
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
            {formatCurrency(financialSummary.totalSales)}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
            {financialSummary.invoicesCount} Invoices generated
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.netProfitTitle}
          </div>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(financialSummary.netProfit)}
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
            {financialSummary.netMarginPercent.toFixed(1)}% Net Margin
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Total Operational Costs
          </div>
          <div className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
            {formatCurrency(financialSummary.totalExpenses)}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Rent, power, salary, etc.</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {t.avgBillValue}
          </div>
          <div className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1">
            {formatCurrency(financialSummary.avgBill)}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Per customer transaction</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Sales & Profit Revenue Chart (lg:col-span-8) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
              Sales & Gross Profit Trend (बिक्री व मुनाफा)
            </h3>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">All Transactions</span>
          </div>

          <div className="h-64 w-full">
            {salesTrendData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-500 text-xs">
                No transaction data available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    formatter={(val: any) => formatCurrency(Number(val))}
                    contentStyle={{
                      borderRadius: '12px',
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      color: '#f8fafc',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="sales" name="Total Sales (₹)" fill="#10B981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="profit" name="Gross Profit (₹)" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Payment Modes Pie Chart (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
              {t.paymentBreakdownTitle}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">By payment channels</p>
          </div>

          <div className="h-52 w-full">
            {paymentBreakdownData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-500 text-xs">
                No payment data
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentBreakdownData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={45}
                    paddingAngle={4}
                  >
                    {paymentBreakdownData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => formatCurrency(Number(val))}
                    contentStyle={{
                      borderRadius: '12px',
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      color: '#f8fafc',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {paymentBreakdownData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 dark:text-slate-400 truncate">{item.name}:</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Selling Products Leaderboard */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
        <h3 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-500" />
          <span>{t.topSellingItems}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {topSellingItems.map((prod, idx) => (
            <div
              key={prod.name}
              className="p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 relative overflow-hidden"
            >
              <div className="text-[10px] font-black text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 w-5 h-5 rounded-full flex items-center justify-center mb-2">
                #{idx + 1}
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-tight">
                {prod.name}
              </h4>
              <div className="mt-2 text-xs">
                <div className="text-slate-500 dark:text-slate-400">
                  Qty Sold: <span className="font-bold text-slate-800 dark:text-slate-200">{prod.qty} {prod.unit}</span>
                </div>
                <div className="text-emerald-700 dark:text-emerald-400 font-extrabold mt-0.5">
                  Revenue: {formatCurrency(prod.revenue)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Daily Report Modal */}
      <DailyReportPrintModal
        isOpen={isDailyReportModalOpen}
        onClose={() => setIsDailyReportModalOpen(false)}
      />
    </div>
  );
};
