import React, { useState, useMemo, useEffect } from 'react';
import {
  Wallet,
  IndianRupee,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  TrendingDown,
  Calendar,
  Layers,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  Calculator,
  Coins,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Receipt,
  FileText,
  Info,
  HelpCircle,
  QrCode,
  Smartphone,
  Building2,
  CreditCard
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Expense } from '../../types';
import { AddExpenseModal } from './AddExpenseModal';

export const ExpenseGallaView: React.FC = () => {
  const {
    dailyGalla,
    updateDailyGallaOpening,
    updateDailyGallaActualCash,
    closeDayGalla,
    expenses,
    deleteExpense,
    invoices,
    khataTransactions,
    formatCurrency,
    t,
    language,
  } = useShop();

  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState<string | null>(null);
  const [openingCashInput, setOpeningCashInput] = useState<number | ''>(dailyGalla.openingCash);
  const [isOpeningSaved, setIsOpeningSaved] = useState(false);
  const [showDataSourceDetails, setShowDataSourceDetails] = useState(true);
  const [activeSourceTab, setActiveSourceTab] = useState<'formula' | 'sales' | 'udhaar' | 'expenses' | 'upi_sales' | 'upi_udhaar' | 'upi_expenses'>('formula');
  
  const [actualCountedInput, setActualCountedInput] = useState<number | ''>(
    dailyGalla.actualClosingCash !== undefined ? dailyGalla.actualClosingCash : dailyGalla.expectedClosingCash
  );
  const [isClosingSuccess, setIsClosingSuccess] = useState(false);
  const [showDenominations, setShowDenominations] = useState(false);

  // Indian Rupee Denominations Counter (₹500, ₹200, ₹100, ₹50, ₹20, ₹10, ₹5/Coins)
  const [denominations, setDenominations] = useState<{ [key: number]: number }>({
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
    5: 0, // Coins & small change
  });

  // Sync actualCountedInput with context changes if loaded
  useEffect(() => {
    if (dailyGalla.actualClosingCash !== undefined) {
      setActualCountedInput(dailyGalla.actualClosingCash);
    }
  }, [dailyGalla.actualClosingCash]);

  const todayStr = new Date().toISOString().split('T')[0];

  // 1. CASH Data sources for today's galla
  const todayCashInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (inv.status === 'CANCELLED') return false;
      const isToday = inv.createdAt?.startsWith(todayStr) || inv.createdAt?.includes(todayStr);
      if (!isToday) return false;
      const cashPortion = inv.paymentMode === 'CASH' ? inv.grandTotal : (inv.paymentBreakdown?.cash || 0);
      return cashPortion > 0;
    });
  }, [invoices, todayStr]);

  const todayCashUdhaarTx = useMemo(() => {
    return khataTransactions.filter((tx) => {
      const isToday = tx.date === todayStr || tx.createdAt?.startsWith(todayStr);
      return isToday && tx.type === 'PAYMENT_RECEIVED' && tx.paymentMode === 'CASH';
    });
  }, [khataTransactions, todayStr]);

  const todayCashExpensesList = useMemo(() => {
    return expenses.filter((e) => e.date === todayStr && e.paymentMode === 'CASH');
  }, [expenses, todayStr]);

  // 2. UPI & DIGITAL Data sources for today
  const todayUpiInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (inv.status === 'CANCELLED') return false;
      const isToday = inv.createdAt?.startsWith(todayStr) || inv.createdAt?.includes(todayStr);
      if (!isToday) return false;
      const upiPortion = (inv.paymentMode === 'UPI' || inv.paymentMode === 'ONLINE' || inv.paymentMode === 'CARD')
        ? inv.grandTotal
        : (inv.paymentBreakdown?.upi || inv.paymentBreakdown?.online || 0);
      return upiPortion > 0;
    });
  }, [invoices, todayStr]);

  const totalTodayUpiSales = useMemo(() => {
    return todayUpiInvoices.reduce((sum, inv) => {
      const upiPortion = (inv.paymentMode === 'UPI' || inv.paymentMode === 'ONLINE' || inv.paymentMode === 'CARD')
        ? inv.grandTotal
        : (inv.paymentBreakdown?.upi || inv.paymentBreakdown?.online || 0);
      return sum + upiPortion;
    }, 0);
  }, [todayUpiInvoices]);

  const todayUpiUdhaarTx = useMemo(() => {
    return khataTransactions.filter((tx) => {
      const isToday = tx.date === todayStr || tx.createdAt?.startsWith(todayStr);
      return isToday && tx.type === 'PAYMENT_RECEIVED' && (tx.paymentMode === 'UPI' || tx.paymentMode === 'ONLINE' || tx.paymentMode === 'BANK');
    });
  }, [khataTransactions, todayStr]);

  const totalTodayUpiUdhaar = useMemo(() => {
    return todayUpiUdhaarTx.reduce((sum, tx) => sum + tx.amount, 0);
  }, [todayUpiUdhaarTx]);

  const todayUpiExpensesList = useMemo(() => {
    return expenses.filter((e) => e.date === todayStr && (e.paymentMode === 'UPI' || e.paymentMode === 'ONLINE' || e.paymentMode === 'BANK'));
  }, [expenses, todayStr]);

  const totalTodayUpiExpenses = useMemo(() => {
    return todayUpiExpensesList.reduce((sum, e) => sum + e.amount, 0);
  }, [todayUpiExpensesList]);

  // Combined Business Aggregates
  const grossTodayUpiCollected = totalTodayUpiSales + totalTodayUpiUdhaar;
  const netTodayUpiInBank = grossTodayUpiCollected - totalTodayUpiExpenses;
  const grossTodayCashCollected = dailyGalla.cashSales + dailyGalla.cashUdhaarCollected;
  const grandTotalBusinessCollection = grossTodayCashCollected + grossTodayUpiCollected;
  const grandTotalExpensesToday = dailyGalla.cashExpenses + totalTodayUpiExpenses;
  const grandTotalNetEarningsToday = grandTotalBusinessCollection - grandTotalExpensesToday;

  const totalMonthlyExpenses = useMemo(() => {
    const thisMonth = todayStr.substring(0, 7);
    return expenses
      .filter((e) => e.date.startsWith(thisMonth))
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses, todayStr]);

  const allExpensesSorted = useMemo(() => {
    return [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses]);

  // Live difference calculation
  const currentActualCounted = actualCountedInput === '' ? 0 : Number(actualCountedInput);
  const currentDifference = currentActualCounted - dailyGalla.expectedClosingCash;

  const handleUpdateOpening = () => {
    if (openingCashInput !== '') {
      updateDailyGallaOpening(Number(openingCashInput));
      setIsOpeningSaved(true);
      setTimeout(() => setIsOpeningSaved(false), 2500);
    }
  };

  // Immediate real-time update when typing into actual cash counted
  const handleActualCountChange = (value: number | '') => {
    setActualCountedInput(value);
    if (value !== '') {
      updateDailyGallaActualCash(Number(value));
    }
  };

  // Match system expected cash
  const handleFillExpected = () => {
    setActualCountedInput(dailyGalla.expectedClosingCash);
    updateDailyGallaActualCash(dailyGalla.expectedClosingCash);
  };

  // Denomination note change
  const handleDenomChange = (denom: number, count: number) => {
    const validCount = Math.max(0, count || 0);
    const updated = { ...denominations, [denom]: validCount };
    setDenominations(updated);

    const total = Object.entries(updated).reduce(
      (sum, [d, c]) => sum + Number(d) * (Number(c) || 0),
      0
    );
    setActualCountedInput(total);
    updateDailyGallaActualCash(total);
  };

  const handleResetDenominations = () => {
    setDenominations({ 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0, 5: 0 });
  };

  const confirmDeleteExpense = () => {
    if (!expenseToDelete) return;
    deleteExpense(expenseToDelete.id);
    const title = expenseToDelete.title;
    setExpenseToDelete(null);
    setDeleteSuccessMsg(language === 'hi' ? `✓ खर्च "${title}" हटा दिया गया` : `✓ Expense "${title}" deleted`);
    setTimeout(() => setDeleteSuccessMsg(null), 3000);
  };

  const handleCloseDay = () => {
    const counted = actualCountedInput !== '' ? Number(actualCountedInput) : dailyGalla.expectedClosingCash;
    closeDayGalla(counted);
    setIsClosingSuccess(true);
    setTimeout(() => setIsClosingSuccess(false), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-5">
      
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Wallet className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            <span>{t.expenses}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.expensesSubtitle}</p>
        </div>

        <button
          onClick={() => setIsAddExpenseOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.logExpense}</span>
        </button>
      </div>

      {/* SECTION 1: DAILY GALLA & DIGITAL PAYMENT RECONCILIATION */}
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5 transition-colors duration-200">
        
        {/* Header with Title and Date */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span>{t.dailyGallaHeading}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-slate-800 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                  {language === 'hi' ? 'दुकान गल्ला + UPI बैंक' : 'Cash Drawer + UPI Bank'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {dailyGalla.isClosed && (
              <span className="bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {language === 'hi' ? 'गल्ला हिसाब लॉक' : 'Day Closed'}
              </span>
            )}
          </div>
        </div>

        {/* ----------------- PART A: PHYSICAL CASH DRAWER (नकद गल्ला) ----------------- */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wide">
              <Coins className="w-4 h-4" />
              <span>{language === 'hi' ? '1. दुकान का नकद गल्ला (Physical Cash in Drawer)' : '1. Physical Cash Drawer (Galla)'}</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {language === 'hi' ? 'हाथ में आने-जाने वाला नकद' : 'Hard cash flows'}
            </span>
          </div>

          {/* Live Cash Flow Math 5-Card Layout */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            
            {/* Card 1: Opening Cash */}
            <div className="bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 p-3.5 rounded-2xl space-y-1 shadow-2xs">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t.openingCash}
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={openingCashInput}
                  onChange={(e) =>
                    setOpeningCashInput(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-24 text-base font-black text-slate-900 dark:text-white bg-white dark:bg-slate-900 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
                <button
                  onClick={handleUpdateOpening}
                  className="px-2 py-1 text-[11px] bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg font-bold transition-colors cursor-pointer"
                >
                  {isOpeningSaved ? '✓' : 'Set'}
                </button>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {isOpeningSaved ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓ सुबह का गल्ला सेट</span>
                ) : (
                  'Morning float'
                )}
              </div>
            </div>

            {/* Card 2: Cash In (Sales + Udhaar) */}
            <div className="bg-emerald-50/70 dark:bg-slate-800/90 border border-emerald-200/80 dark:border-slate-700/80 p-3.5 rounded-2xl space-y-1 shadow-2xs">
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                Cash Inflow (+)
              </div>
              <div className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400">
                +{formatCurrency(grossTodayCashCollected)}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate font-medium">
                Sales: {formatCurrency(dailyGalla.cashSales)} | Khata: {formatCurrency(dailyGalla.cashUdhaarCollected)}
              </div>
            </div>

            {/* Card 3: Cash Out (Expenses) */}
            <div className="bg-rose-50/70 dark:bg-slate-800/90 border border-rose-200/80 dark:border-slate-700/80 p-3.5 rounded-2xl space-y-1 shadow-2xs">
              <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 uppercase tracking-wider">
                Cash Outflow (-)
              </div>
              <div className="text-lg sm:text-xl font-black text-rose-600 dark:text-rose-400">
                -{formatCurrency(dailyGalla.cashExpenses)}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate font-medium">{todayCashExpensesList.length} cash expenses</div>
            </div>

            {/* Card 4: Expected Closing Cash */}
            <div className="bg-amber-50 dark:bg-gradient-to-tr dark:from-amber-600/30 dark:to-amber-500/10 border border-amber-300 dark:border-amber-500/40 p-3.5 rounded-2xl space-y-1 shadow-2xs">
              <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
                {t.expectedCash}
              </div>
              <div className="text-lg sm:text-xl font-black text-amber-700 dark:text-amber-400">
                {formatCurrency(dailyGalla.expectedClosingCash)}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-300 truncate font-medium">System Cash Target</div>
            </div>

            {/* Card 5: LIVE ACTUAL COUNTED & DIFFERENCE */}
            <div
              className={`p-3.5 rounded-2xl border col-span-2 sm:col-span-1 space-y-1 transition-all shadow-2xs ${
                actualCountedInput === ''
                  ? 'bg-slate-50 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80'
                  : currentDifference === 0
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-500/60'
                  : currentDifference > 0
                  ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-500/60'
                  : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-500/60'
              }`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider flex items-center justify-between">
                <span className={currentDifference === 0 ? 'text-emerald-800 dark:text-emerald-300' : currentDifference > 0 ? 'text-blue-800 dark:text-blue-300' : 'text-rose-800 dark:text-rose-300'}>
                  {language === 'hi' ? 'गिना हुआ नकद' : 'Actual Counted'}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700">
                  {currentDifference === 0 ? '✓ Matched' : currentDifference > 0 ? '+Surplus' : '-Shortage'}
                </span>
              </div>

              <div
                className={`text-lg sm:text-xl font-black ${
                  currentDifference === 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : currentDifference > 0
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatCurrency(currentActualCounted)}
              </div>

              <div className="text-[10px] font-bold truncate">
                {actualCountedInput === '' ? (
                  <span className="text-slate-500 dark:text-slate-400">Enter cash below</span>
                ) : currentDifference === 0 ? (
                  <span className="text-emerald-700 dark:text-emerald-300">✓ 0 अंतर (Exact Match)</span>
                ) : currentDifference > 0 ? (
                  <span className="text-blue-700 dark:text-blue-300">+{formatCurrency(currentDifference)} ज़्यादा (Extra)</span>
                ) : (
                  <span className="text-rose-700 dark:text-rose-300">{formatCurrency(currentDifference)} कम (Shortage)</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ----------------- PART B: UPI & DIGITAL BANK COLLECTION (अलग से UPI/बैंक खाता) ----------------- */}
        <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-gradient-to-r dark:from-indigo-950/70 dark:via-slate-900 dark:to-indigo-950/50 border border-indigo-200/90 dark:border-indigo-500/30 space-y-3 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200/70 dark:border-indigo-500/20 pb-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/40">
                <QrCode className="w-4 h-4" />
              </span>
              <div>
                <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                  {language === 'hi' ? '2. आज का UPI व बैंक कलेक्शन (Online / Bank Account Ledger)' : '2. Today\'s UPI & Digital Bank Ledger'}
                </span>
                <span className="ml-2 text-[10px] text-indigo-700/80 dark:text-indigo-300/70 font-medium">
                  {language === 'hi' ? 'सीधे बैंक खाते में आया पैसा' : 'Credited directly to bank account'}
                </span>
              </div>
            </div>

            <div className="text-xs font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>बैंक शुद्ध जमा (Net In Bank):</span>
              <span className="text-sm font-black text-indigo-700 dark:text-indigo-300">
                {formatCurrency(netTodayUpiInBank)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* UPI Sales */}
            <div className="bg-white dark:bg-slate-900/80 p-3 rounded-xl border border-indigo-100 dark:border-indigo-500/20 shadow-2xs space-y-0.5">
              <div className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                <Smartphone className="w-3 h-3" />
                <span>UPI बिल बिक्री</span>
              </div>
              <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
                +{formatCurrency(totalTodayUpiSales)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                {todayUpiInvoices.length} {language === 'hi' ? 'UPI/QR बिल' : 'UPI Invoices'}
              </div>
            </div>

            {/* UPI Udhaar Collected */}
            <div className="bg-white dark:bg-slate-900/80 p-3 rounded-xl border border-indigo-100 dark:border-indigo-500/20 shadow-2xs space-y-0.5">
              <div className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1">
                <ArrowDownLeft className="w-3 h-3" />
                <span>उधारी से UPI आया</span>
              </div>
              <div className="text-base font-black text-emerald-600 dark:text-emerald-300">
                +{formatCurrency(totalTodayUpiUdhaar)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                {todayUpiUdhaarTx.length} {language === 'hi' ? 'ऑनलाइन खाता जमा' : 'Online Khata payments'}
              </div>
            </div>

            {/* UPI / Bank Expenses */}
            <div className="bg-white dark:bg-slate-900/80 p-3 rounded-xl border border-indigo-100 dark:border-indigo-500/20 shadow-2xs space-y-0.5">
              <div className="text-[10px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" />
                <span>UPI/बैंक खर्चे</span>
              </div>
              <div className="text-base font-black text-rose-600 dark:text-rose-400">
                -{formatCurrency(totalTodayUpiExpenses)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                {todayUpiExpensesList.length} {language === 'hi' ? 'ऑनलाइन भुगतान खर्चे' : 'Online paid expenses'}
              </div>
            </div>

            {/* Total Gross UPI Collection */}
            <div className="bg-indigo-600 text-white dark:bg-indigo-950/90 p-3 rounded-xl dark:border dark:border-indigo-400/30 shadow-xs space-y-0.5">
              <div className="text-[10px] font-black text-indigo-100 dark:text-indigo-200 uppercase tracking-wider">
                {language === 'hi' ? 'कुल UPI कलेक्शन (Gross)' : 'Total UPI Inflow'}
              </div>
              <div className="text-base sm:text-lg font-black text-white dark:text-indigo-300">
                +{formatCurrency(grossTodayUpiCollected)}
              </div>
              <div className="text-[10px] text-indigo-100/80 dark:text-indigo-200/70 font-medium">
                {todayUpiInvoices.length + todayUpiUdhaarTx.length} {language === 'hi' ? 'कुल डिजिटल लेन-देन' : 'Total Digital tx'}
              </div>
            </div>
          </div>
        </div>

        {/* ----------------- PART C: GRAND TOTAL COMBINED DAILY BUSINESS REVENUE ----------------- */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-amber-100/50 to-indigo-50/70 dark:from-amber-950/80 dark:via-slate-950 dark:to-indigo-950/80 border-2 border-amber-300 dark:border-amber-500/40 space-y-3 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-400/50 dark:border-amber-500/40">
                <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{language === 'hi' ? '🌟 आज का संपूर्ण दैनिक बिज़नेस हिसाब (Grand Total Daily Summary)' : '🌟 Grand Total Daily Business Collection'}</span>
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                  {language === 'hi' ? 'नकद गल्ला + UPI/बैंक का सम्पूर्ण कुल जोड़' : 'Combined cash in hand + bank digital inflows'}
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                {language === 'hi' ? 'आज की कुल कमाई (Gross Inflow)' : 'Total Revenue Inflow'}:
              </div>
              <div className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-400">
                {formatCurrency(grandTotalBusinessCollection)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-amber-200/80 dark:border-slate-800 text-xs">
            <div className="p-2.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-amber-200/80 dark:border-slate-800 flex items-center justify-between shadow-2xs">
              <div>
                <div className="text-slate-700 dark:text-slate-400 font-medium">💵 कुल नकद वसूली (Cash):</div>
                <div className="text-[10px] text-slate-500">बिक्री + उधारी नकद</div>
              </div>
              <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
                +{formatCurrency(grossTodayCashCollected)}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-indigo-200/80 dark:border-slate-800 flex items-center justify-between shadow-2xs">
              <div>
                <div className="text-indigo-800 dark:text-indigo-300 font-medium">📱 कुल UPI वसूली (Digital):</div>
                <div className="text-[10px] text-slate-500">QR + उधारी UPI</div>
              </div>
              <div className="text-base font-black text-indigo-600 dark:text-indigo-300">
                +{formatCurrency(grossTodayUpiCollected)}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-amber-200/80 dark:border-slate-800 flex items-center justify-between shadow-2xs">
              <div>
                <div className="text-amber-800 dark:text-amber-300 font-bold">✨ कुल शुद्ध बचत (Net Earning):</div>
                <div className="text-[10px] text-slate-500">कुल कमाई - कुल खर्चे ({formatCurrency(grandTotalExpensesToday)})</div>
              </div>
              <div className="text-base font-black text-amber-600 dark:text-amber-300">
                {formatCurrency(grandTotalNetEarningsToday)}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Data Source & Formula Explorer Header Button */}
        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/70 p-3.5 space-y-3 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300">
                <HelpCircle className="w-4 h-4" />
              </span>
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {language === 'hi' ? 'गल्ला व UPI हिसाब कहाँ से आया? (Data Sources & Formula Audit)' : 'Where does this Expected Cash come from?'}
                </span>
                <span className="ml-2 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {language === 'hi' ? 'लाइव नकद व UPI बिलों का अलग-अलग हिसाब' : 'Live calculation from today\'s records'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowDataSourceDetails(!showDataSourceDetails)}
                className="px-2.5 py-1 text-[11px] bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg font-bold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>{showDataSourceDetails ? (language === 'hi' ? 'विवरण छुपाएं' : 'Hide Details') : (language === 'hi' ? 'विवरण देखें' : 'View Source Details')}</span>
                {showDataSourceDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Collapsible Full Breakdown Details */}
          {showDataSourceDetails && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700/80 animate-in fade-in">
              {/* Formula Equation Banner */}
              <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                <div className="text-slate-700 dark:text-slate-300 font-medium flex flex-wrap items-center gap-1.5">
                  <span className="text-amber-700 dark:text-amber-400 font-bold">सुबह का गल्ला ({formatCurrency(dailyGalla.openingCash)})</span>
                  <span className="text-slate-400">+</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">नकद बिक्री ({formatCurrency(dailyGalla.cashSales)})</span>
                  <span className="text-slate-400">+</span>
                  <span className="text-emerald-600 dark:text-emerald-300 font-bold">उधारी वसूली ({formatCurrency(dailyGalla.cashUdhaarCollected)})</span>
                  <span className="text-slate-400">-</span>
                  <span className="text-rose-700 dark:text-rose-400 font-bold">नकद खर्च ({formatCurrency(dailyGalla.cashExpenses)})</span>
                  <span className="text-slate-400">=</span>
                  <span className="text-amber-700 dark:text-amber-300 font-black text-sm">{formatCurrency(dailyGalla.expectedClosingCash)} (गल्ला अपेक्षित नकद)</span>
                </div>
              </div>

              {/* Sub Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                <button
                  type="button"
                  onClick={() => setActiveSourceTab('formula')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeSourceTab === 'formula'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {language === 'hi' ? '🧮 फॉर्मूला सारांश' : 'Formula Summary'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSourceTab('sales')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    activeSourceTab === 'sales'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'आज के नकद बिल' : 'Today\'s Cash Bills'} ({todayCashInvoices.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSourceTab('udhaar')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    activeSourceTab === 'udhaar'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'उधारी नकद आया' : 'Udhaar Cash Collected'} ({todayCashUdhaarTx.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSourceTab('expenses')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    activeSourceTab === 'expenses'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'गल्ले से नकद खर्च' : 'Cash Expenses'} ({todayCashExpensesList.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSourceTab('upi_sales')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    activeSourceTab === 'upi_sales'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'आज के UPI बिल' : 'Today\'s UPI Bills'} ({todayUpiInvoices.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSourceTab('upi_udhaar')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    activeSourceTab === 'upi_udhaar'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'उधारी UPI आया' : 'Udhaar UPI Collected'} ({todayUpiUdhaarTx.length})</span>
                </button>
              </div>

              {/* Tab Content 1: Formula Summary */}
              {activeSourceTab === 'formula' && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
                    <div className="text-slate-600 dark:text-slate-400 font-medium">1. सुबह का शुरुआती कैश (Float):</div>
                    <div className="font-black text-amber-700 dark:text-amber-400 text-sm">{formatCurrency(dailyGalla.openingCash)}</div>
                    <div className="text-[10px] text-slate-500">सुबह काउंटर खोलते समय रखा गया नकद</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
                    <div className="text-emerald-700 dark:text-emerald-400 font-medium">2. आज की नकद बिक्री (Cash Sales):</div>
                    <div className="font-black text-emerald-600 dark:text-emerald-400 text-sm">+{formatCurrency(dailyGalla.cashSales)}</div>
                    <div className="text-[10px] text-slate-500">कुल {todayCashInvoices.length} नकद बिलों से आया पैसा</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
                    <div className="text-emerald-700 dark:text-emerald-300 font-medium">3. उधारी वसूली (Khata Cash Recv):</div>
                    <div className="font-black text-emerald-600 dark:text-emerald-300 text-sm">+{formatCurrency(dailyGalla.cashUdhaarCollected)}</div>
                    <div className="text-[10px] text-slate-500">ग्राहकों द्वारा पुरानी उधारी का नकद भुगतान</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
                    <div className="text-rose-700 dark:text-rose-400 font-medium">4. गल्ले से खर्च (Cash Out):</div>
                    <div className="font-black text-rose-600 dark:text-rose-400 text-sm">-{formatCurrency(dailyGalla.cashExpenses)}</div>
                    <div className="text-[10px] text-slate-500">चाय, नाश्ता, माल भाड़ा या दुकान खर्चे</div>
                  </div>
                </div>
              )}

              {/* Tab Content 2: Cash Invoices */}
              {activeSourceTab === 'sales' && (
                <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden text-xs shadow-2xs">
                  {todayCashInvoices.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-xs">
                      आज अभी तक कोई नकद बिल नहीं बना है।
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
                      {todayCashInvoices.map((inv) => {
                        const cashPortion = inv.paymentMode === 'CASH' ? inv.grandTotal : (inv.paymentBreakdown?.cash || 0);
                        return (
                          <div key={inv.id} className="p-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white">{inv.invoiceNumber}</span>
                              <span className="text-slate-600 dark:text-slate-400 ml-2">({inv.customerName})</span>
                              <div className="text-[10px] text-slate-500">{inv.date} &bull; {inv.items.length} सामान &bull; मोड: {inv.paymentMode}</div>
                            </div>
                            <div className="text-right">
                              <span className="font-black text-emerald-600 dark:text-emerald-400">+{formatCurrency(cashPortion)}</span>
                              {inv.paymentMode === 'SPLIT' && (
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">कुल बिल: {formatCurrency(inv.grandTotal)}</div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Tab Content 3: Udhaar Cash Received */}
              {activeSourceTab === 'udhaar' && (
                <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden text-xs shadow-2xs">
                  {todayCashUdhaarTx.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-xs">
                      आज उधारी खाते से कोई नकद जमा (Payment Received) नहीं हुआ है।
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
                      {todayCashUdhaarTx.map((tx) => (
                        <div key={tx.id} className="p-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white">{tx.customerName}</span>
                            {tx.customerPhone && <span className="text-slate-500 dark:text-slate-400 ml-2">({tx.customerPhone})</span>}
                            <div className="text-[10px] text-slate-500">{tx.note || 'खाता नकद भुगतान'}</div>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-emerald-600 dark:text-emerald-400">+{formatCurrency(tx.amount)}</span>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">मोड: CASH</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab Content 4: Cash Expenses */}
              {activeSourceTab === 'expenses' && (
                <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden text-xs shadow-2xs">
                  {todayCashExpensesList.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-xs">
                      आज गल्ले से कोई नकद खर्च नहीं हुआ है।
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
                      {todayCashExpensesList.map((exp) => (
                        <div key={exp.id} className="p-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white">{exp.title}</span>
                            <span className="text-slate-500 dark:text-slate-400 ml-2 text-[10px]">({t.expenseCategories[exp.category] || exp.category})</span>
                            {exp.note && <div className="text-[10px] text-slate-500">{exp.note}</div>}
                          </div>
                          <div className="text-right">
                            <span className="font-black text-rose-600 dark:text-rose-400">-{formatCurrency(exp.amount)}</span>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">गल्ला नकद से भुगतान</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab Content 5: Today's UPI Invoices */}
              {activeSourceTab === 'upi_sales' && (
                <div className="bg-white dark:bg-slate-950 rounded-xl border border-indigo-200 dark:border-indigo-500/30 overflow-hidden text-xs shadow-2xs">
                  {todayUpiInvoices.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-xs">
                      आज अभी तक कोई UPI/ऑनलाइन बिल नहीं बना है।
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
                      {todayUpiInvoices.map((inv) => {
                        const upiPortion = (inv.paymentMode === 'UPI' || inv.paymentMode === 'ONLINE' || inv.paymentMode === 'CARD')
                          ? inv.grandTotal
                          : (inv.paymentBreakdown?.upi || inv.paymentBreakdown?.online || 0);
                        return (
                          <div key={inv.id} className="p-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                            <div>
                              <span className="font-bold text-indigo-700 dark:text-indigo-300">{inv.invoiceNumber}</span>
                              <span className="text-slate-700 dark:text-slate-300 ml-2">({inv.customerName})</span>
                              <div className="text-[10px] text-slate-500">{inv.date} &bull; {inv.items.length} सामान &bull; मोड: {inv.paymentMode}</div>
                            </div>
                            <div className="text-right">
                              <span className="font-black text-indigo-600 dark:text-indigo-400">+{formatCurrency(upiPortion)}</span>
                              {inv.paymentMode === 'SPLIT' && (
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">कुल बिल: {formatCurrency(inv.grandTotal)}</div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Tab Content 6: Today's UPI Udhaar Collected */}
              {activeSourceTab === 'upi_udhaar' && (
                <div className="bg-white dark:bg-slate-950 rounded-xl border border-indigo-200 dark:border-indigo-500/30 overflow-hidden text-xs shadow-2xs">
                  {todayUpiUdhaarTx.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 dark:text-slate-400 text-xs">
                      आज उधारी खाते से कोई UPI/ऑनलाइन भुगतान जमा नहीं हुआ है।
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
                      {todayUpiUdhaarTx.map((tx) => (
                        <div key={tx.id} className="p-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                          <div>
                            <span className="font-bold text-indigo-700 dark:text-indigo-300">{tx.customerName}</span>
                            {tx.customerPhone && <span className="text-slate-500 dark:text-slate-400 ml-2">({tx.customerPhone})</span>}
                            <div className="text-[10px] text-slate-500">{tx.note || 'खाता UPI भुगतान'}</div>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-indigo-600 dark:text-indigo-300">+{formatCurrency(tx.amount)}</span>
                            <div className="text-[10px] text-indigo-700 dark:text-indigo-400">मोड: {tx.paymentMode}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tally Closing & Direct Input Row */}
        <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{t.actualCash} (हाथ में गिना हुआ नकद):</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <IndianRupee className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="number"
                      placeholder={dailyGalla.expectedClosingCash.toString()}
                      value={actualCountedInput}
                      onChange={(e) =>
                        handleActualCountChange(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      className="pl-8 pr-3 py-1.5 text-base font-black text-slate-900 dark:text-white bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 w-44"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleFillExpected}
                    className="px-2.5 py-1.5 text-[11px] bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-bold transition-colors cursor-pointer border border-slate-300 dark:border-slate-600"
                    title="Copy expected cash to counted"
                  >
                    {language === 'hi' ? 'सिस्टम बराबर भरें' : 'Match Expected'}
                  </button>
                </div>
              </div>

              {/* Difference live badge */}
              {actualCountedInput !== '' && (
                <div className="text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xs">
                  <div className="text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold">{t.difference}:</div>
                  <div
                    className={`text-sm font-black flex items-center gap-1 ${
                      currentDifference === 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : currentDifference > 0
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    <span>{formatCurrency(currentDifference)}</span>
                    <span className="text-[11px] font-normal">
                      {currentDifference === 0
                        ? ' (✓ पूरा मैच)'
                        : currentDifference > 0
                        ? ' (फ़ालतू नकद / Extra)'
                        : ' (कमी / Shortage)'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDenominations(!showDenominations)}
                className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold text-xs shadow-2xs transition-all flex items-center gap-1.5 border border-slate-300 dark:border-slate-600 cursor-pointer"
              >
                <Calculator className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{language === 'hi' ? 'नोट कैलकुलेटर' : 'Note Counter'}</span>
                {showDenominations ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={handleCloseDay}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.closeGallaForDay}</span>
              </button>
            </div>
          </div>

          {/* Expandable Indian Note Denomination Calculator */}
          {showDenominations && (
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700/80 space-y-3 shadow-xs animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <div className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <Coins className="w-4 h-4" />
                  <span>{language === 'hi' ? 'भारतीय करेंसी नोट गिनें (Denomination Cash Tally)' : 'Count Cash by Notes & Coins'}</span>
                </div>
                <button
                  onClick={handleResetDenominations}
                  className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{language === 'hi' ? 'साफ़ करें' : 'Reset'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {[
                  { denom: 500, label: '₹500 Note' },
                  { denom: 200, label: '₹200 Note' },
                  { denom: 100, label: '₹100 Note' },
                  { denom: 50, label: '₹50 Note' },
                  { denom: 20, label: '₹20 Note' },
                  { denom: 10, label: '₹10 Note' },
                  { denom: 5, label: 'सिक्के / खुल्ले' },
                ].map(({ denom, label }) => {
                  const count = denominations[denom] || 0;
                  const total = denom * count;
                  return (
                    <div key={denom} className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex justify-between">
                        <span>{label}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400 dark:text-slate-500 text-[10px]">×</span>
                        <input
                          type="number"
                          min="0"
                          value={count === 0 ? '' : count}
                          onChange={(e) => handleDenomChange(denom, Number(e.target.value))}
                          placeholder="0"
                          className="w-full text-center font-bold bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-lg border border-slate-300 dark:border-slate-700 py-1 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                        />
                      </div>
                      <div className="text-right text-[11px] font-black text-amber-700 dark:text-amber-400 pt-0.5">
                        ={formatCurrency(total)}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <span className="text-slate-600 dark:text-slate-400 font-medium">
                  {language === 'hi' ? 'कुल नोटों का योग:' : 'Total Calculated from Notes:'}
                </span>
                <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(currentActualCounted)}
                </span>
              </div>
            </div>
          )}
        </div>

        {isClosingSuccess && (
          <div className="p-3 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/30 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold text-center animate-in fade-in">
            ✓ {language === 'hi' ? 'आज का गल्ला हिसाब सफलतापूर्वक सुरक्षित व बंद कर दिया गया!' : 'Galla tally recorded and saved for the day!'}
          </div>
        )}
      </div>

      {/* SECTION 2: EXPENSES LOG TABLE */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <span>{t.allExpenses}</span>
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
              (This Month Total: {formatCurrency(totalMonthlyExpenses)})
            </span>
          </h3>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">{t.date}</th>
                  <th className="px-3 py-3">{t.expenseTitle}</th>
                  <th className="px-3 py-3">{t.expenseCategory}</th>
                  <th className="px-3 py-3">{t.paidVia}</th>
                  <th className="px-3 py-3 text-right">{t.amount}</th>
                  <th className="px-4 py-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {allExpensesSorted.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400 dark:text-slate-500 font-medium">
                      No expenses recorded yet. Click &quot;+ Record Expense&quot; to add one.
                    </td>
                  </tr>
                ) : (
                  allExpensesSorted.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                        {exp.date}
                      </td>

                      <td className="px-3 py-3 font-bold text-slate-900 dark:text-white">
                        {exp.title}
                        {exp.receiptNumber && (
                          <span className="ml-2 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                            Ref: {exp.receiptNumber}
                          </span>
                        )}
                        {exp.note && <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">{exp.note}</div>}
                      </td>

                      <td className="px-3 py-3">
                        <span className="bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800 px-2 py-0.5 rounded text-[10px] font-bold">
                          {t.expenseCategories[exp.category] || exp.category}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            exp.paymentMode === 'CASH'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                          }`}
                        >
                          {exp.paymentMode}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-right font-black text-rose-600 dark:text-rose-400">
                        {formatCurrency(exp.amount)}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setExpenseToDelete(exp)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                          title={language === 'hi' ? 'खर्च हटाएं' : 'Delete expense'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Delete Expense Confirmation Modal */}
      {expenseToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                  {language === 'hi' ? 'खर्च हटाएं?' : 'Delete Expense?'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'hi' ? 'क्या आप इस खर्च को हटाना चाहते हैं?' : 'Are you sure you want to delete this record?'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs space-y-1">
              <div className="font-bold text-slate-900 dark:text-white flex justify-between">
                <span>{expenseToDelete.title}</span>
                <span className="text-rose-600 dark:text-rose-400 font-black">{formatCurrency(expenseToDelete.amount)}</span>
              </div>
              <div className="text-slate-500 dark:text-slate-400 flex justify-between text-[11px]">
                <span>{expenseToDelete.date} &bull; {t.expenseCategories[expenseToDelete.category] || expenseToDelete.category}</span>
                <span className="font-semibold">{expenseToDelete.paymentMode}</span>
              </div>
              {expenseToDelete.paymentMode === 'CASH' && (
                <div className="text-[10px] text-amber-600 dark:text-amber-400 pt-1 border-t border-slate-200 dark:border-slate-700">
                  {language === 'hi' ? 'ℹ️ गल्ले में यह नकद राशि स्वतः वापस जुड़ जाएगी।' : 'ℹ️ This amount will be adjusted back to the daily cash drawer.'}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setExpenseToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                onClick={confirmDeleteExpense}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
              >
                {language === 'hi' ? 'हाँ, हटाएं' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {deleteSuccessMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-emerald-500 font-bold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{deleteSuccessMsg}</span>
        </div>
      )}

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
      />
    </div>
  );
};

export default ExpenseGallaView;
