import React from 'react';
import {
  Store,
  ShoppingCart,
  Package,
  BookOpen,
  Receipt,
  Wallet,
  TrendingUp,
  Settings,
  AlertTriangle,
  Languages,
  PlusCircle,
  Sparkles,
  Check,
  Sun,
  Moon
} from 'lucide-react';
import { useShop } from '../context/ShopContext';

interface HeaderProps {
  onOpenAddProduct: () => void;
  onOpenAddCustomer: () => void;
  onOpenAddExpense: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAddProduct,
  onOpenAddCustomer,
  onOpenAddExpense,
}) => {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    toggleTheme,
    t,
    activeTab,
    setActiveTab,
    shopProfile,
    todayStats,
    dailyGalla,
    totalUdhaarBalance,
    lowStockProducts,
    formatCurrency,
  } = useShop();

  const navItems: Array<{
    id: 'pos' | 'inventory' | 'khata' | 'invoices' | 'expenses' | 'reports' | 'settings';
    label: string;
    icon: any;
    badge: number | null;
    badgeColor?: string;
  }> = [
    {
      id: 'pos',
      label: t.pos,
      icon: ShoppingCart,
      badge: null,
    },
    {
      id: 'inventory',
      label: t.inventory,
      icon: Package,
      badge: lowStockProducts.length > 0 ? lowStockProducts.length : null,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'khata',
      label: t.khata,
      icon: BookOpen,
      badge: null,
    },
    {
      id: 'invoices',
      label: t.invoices,
      icon: Receipt,
      badge: todayStats.billsCount > 0 ? todayStats.billsCount : null,
      badgeColor: 'bg-emerald-600 text-white',
    },
    {
      id: 'expenses',
      label: t.expenses,
      icon: Wallet,
      badge: null,
    },
    {
      id: 'reports',
      label: t.reports,
      icon: TrendingUp,
      badge: null,
    },
    {
      id: 'settings',
      label: t.settings,
      icon: Settings,
      badge: null,
    },
  ];

  return (
    <header className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-xs transition-colors duration-200">
      {/* Top Bar: Shop Branding, Live Summary & Language Switcher */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Store Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-600 to-amber-700 flex items-center justify-center shadow-md text-slate-950 font-black border border-amber-400/40">
            <Store className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-amber-600 dark:text-amber-300 leading-none">
                {shopProfile.name}
              </h1>
              <span className="bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] px-2 py-0.5 rounded-full font-bold border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                {t.liveStore}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5 line-clamp-1 max-w-md font-medium">
              {shopProfile.tagline || 'लड्डू गोपाल, राधा-कृष्ण पोशाक, मुकुट, शृंगार, चुनरी एवं पूजन सामग्री'}
            </p>
          </div>
        </div>

        {/* Live Quick Summary Pills (Desktop) */}
        <div className="hidden lg:flex items-center gap-3">
          <div className="bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-1.5 flex items-center gap-2.5 shadow-2xs">
            <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                {t.todaySales}
              </div>
              <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                {formatCurrency(todayStats.totalSales)}
              </div>
            </div>
          </div>

          <div className="bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-1.5 flex items-center gap-2.5 shadow-2xs">
            <div className="p-1.5 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                {t.todayCashInHand}
              </div>
              <div className="text-sm font-black text-blue-600 dark:text-blue-300">
                {formatCurrency(dailyGalla.expectedClosingCash)}
              </div>
            </div>
          </div>

          <div className="bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-1.5 flex items-center gap-2.5 shadow-2xs">
            <div className="p-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                {t.pendingUdhaar}
              </div>
              <div className="text-sm font-black text-rose-600 dark:text-rose-400">
                {formatCurrency(totalUdhaarBalance)}
              </div>
            </div>
          </div>

          {lowStockProducts.length > 0 && (
            <button
              onClick={() => setActiveTab('inventory')}
              className="bg-amber-50 dark:bg-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/30 border border-amber-300 dark:border-amber-500/50 rounded-xl px-3 py-1.5 flex items-center gap-2 text-amber-800 dark:text-amber-300 transition-colors shadow-2xs cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-bounce" />
              <div className="text-left">
                <div className="text-[10px] uppercase font-bold tracking-wider text-amber-700 dark:text-amber-400">
                  {t.lowStockAlerts}
                </div>
                <div className="text-xs font-black">{lowStockProducts.length} Items</div>
              </div>
            </button>
          )}
        </div>

        {/* Action Controls & Prominent Language Switcher */}
        <div className="flex items-center gap-2.5">
          {/* Prominent Dual Segmented Language Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-inner">
            <button
              onClick={() => setLanguage('en')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                language === 'en'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title="Switch to English"
            >
              <span>🇬🇧</span>
              <span>English</span>
            </button>

            <button
              onClick={() => setLanguage('hi')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                language === 'hi'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title="हिन्दी में बदलें"
            >
              <span>🇮🇳</span>
              <span>हिन्दी</span>
            </button>
          </div>

          {/* Theme Toggle Segmented Control (Light / Dark Mode) */}
          <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-inner">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                theme === 'light'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title={t.lightMode}
            >
              <Sun className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.lightMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'bg-indigo-600 text-white font-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title={t.darkMode}
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.darkMode}</span>
            </button>
          </div>

          {/* Quick Add Buttons */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={onOpenAddProduct}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t.quickAddProduct}</span>
            </button>
            <button
              onClick={onOpenAddCustomer}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>{t.quickAddCustomer}</span>
            </button>
            <button
              onClick={onOpenAddExpense}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{t.quickAddExpense}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation Bar */}
      <nav className="bg-slate-50/90 dark:bg-slate-950/90 border-t border-slate-200 dark:border-slate-800/90 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm ring-1 ring-emerald-500/40'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge !== null && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold leading-none ${
                      item.badgeColor || 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};

