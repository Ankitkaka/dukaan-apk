/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Header } from './components/Header';
import { PosBilling } from './components/POS/PosBilling';
import { InventoryView } from './components/Inventory/InventoryView';
import { KhataView } from './components/Khata/KhataView';
import { InvoicesHistory } from './components/Invoices/InvoicesHistory';
import { ExpenseGallaView } from './components/Expenses/ExpenseGallaView';
import { AnalyticsView } from './components/Analytics/AnalyticsView';
import { ShopSettingsView } from './components/Settings/ShopSettingsView';
import { ThermalReceiptModal } from './components/Receipt/ThermalReceiptModal';
import { ProductModal } from './components/Inventory/ProductModal';
import { QuickCustomerModal } from './components/POS/QuickCustomerModal';
import { AddExpenseModal } from './components/Expenses/AddExpenseModal';

const MainLayout: React.FC = () => {
  const { activeTab } = useShop();

  // Top bar quick modal triggers
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white transition-colors duration-200">
      {/* Global Navigation Header */}
      <Header
        onOpenAddProduct={() => setIsAddProductOpen(true)}
        onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
        onOpenAddExpense={() => setIsAddExpenseOpen(true)}
      />

      {/* Main Content Body */}
      <main className="flex-1 pb-12">
        {activeTab === 'pos' && <PosBilling />}
        {activeTab === 'inventory' && <InventoryView />}
        {activeTab === 'khata' && <KhataView />}
        {activeTab === 'invoices' && <InvoicesHistory />}
        {activeTab === 'expenses' && <ExpenseGallaView />}
        {activeTab === 'reports' && <AnalyticsView />}
        {activeTab === 'settings' && <ShopSettingsView />}
      </main>

      {/* Global Quick Action Modals */}
      <ProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
      />

      <QuickCustomerModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        onCustomerCreated={() => {}}
      />

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
      />

      {/* Global Thermal Receipt & Invoice Print Modal */}
      <ThermalReceiptModal />
    </div>
  );
};

export default function App() {
  return (
    <ShopProvider>
      <MainLayout />
    </ShopProvider>
  );
}
