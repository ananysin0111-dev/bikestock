'use client';

import React, { useState } from 'react';
import { InventoryProvider, useInventory } from '../context/InventoryContext';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/layout/Header';
import { KPIGrid } from '../components/dashboard/KPIGrid';
import { StockOverviewChart } from '../components/dashboard/StockOverviewChart';
import { BrandDistributionChart } from '../components/dashboard/BrandDistributionChart';
import { LowStockAlertsTable } from '../components/dashboard/LowStockAlertsTable';
import { RecentTransactionsTable } from '../components/dashboard/RecentTransactionsTable';
import { PartsCatalogueView } from '../components/catalogue/PartsCatalogueView';
import { StockInView } from '../components/stock/StockInView';
import { StockOutView } from '../components/stock/StockOutView';
import { WorkshopView } from '../components/workshop/WorkshopView';
import { EmployeesView } from '../components/employees/EmployeesView';
import { SuppliersView } from '../components/suppliers/SuppliersView';
import { ReportsView } from '../components/reports/ReportsView';
import { SettingsView } from '../components/settings/SettingsView';
import { ToastContainer } from '../components/ui/ToastContainer';
import { StockInModal } from '../components/modals/StockInModal';
import { StockOutModal } from '../components/modals/StockOutModal';
import { Icons } from '../components/ui/Icons';
import { BIKE_BRANDS, BRAND_THEMES } from '../data/mockData';
import { BikeBrand } from '../types';

function DashboardView() {
  const { selectedBrandFilter, setSelectedBrandFilter, setSelectedBrand, setActiveNav, resetDrilldown } = useInventory();

  const handleBrandCardClick = (brand: BikeBrand) => {
    setSelectedBrandFilter(brand);
  };

  const handleDrilldownToBrandCatalogue = (brand: BikeBrand) => {
    setSelectedBrand(brand);
    setActiveNav('catalogue');
  };

  return (
    <div className="space-y-6">
      {/* Brand Network Status Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Icons.Motorcycle size={18} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Authorized OEM Brand Channels</h3>
              <p className="text-xs text-slate-500">Live inventory synchronization across active motorcycle fleets</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400">Filter active view:</span>
            <button
              onClick={() => setSelectedBrandFilter('ALL')}
              className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-all ${
                selectedBrandFilter === 'ALL'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              All (5)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-3">
          {BIKE_BRANDS.map((brand) => {
            const isSelected = selectedBrandFilter === brand;
            const theme = BRAND_THEMES[brand];

            return (
              <button
                key={brand}
                onClick={() => handleBrandCardClick(brand)}
                className={`p-3 rounded-xl border text-left transition-all group ${
                  isSelected
                    ? `${theme.borderCol} ${theme.bgSoft} shadow-xs ring-2 ring-emerald-500/20`
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.borderCol} ${theme.badgeBg}`}
                  >
                    {brand}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                </div>
                <div className="mt-2">
                  <span className="text-xs font-bold text-slate-900 block truncate group-hover:text-emerald-700">
                    {brand} Spares
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                    OEM Active
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Key Metric KPI Cards */}
      <KPIGrid />

      {/* Charts Section: Movement Area Chart + Brand Distribution Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <StockOverviewChart />
        </div>
        <div className="lg:col-span-1">
          <BrandDistributionChart />
        </div>
      </div>

      {/* Low Stock Alerts Urgency Table */}
      <LowStockAlertsTable />

      {/* Recent Inventory Transactions Table */}
      <RecentTransactionsTable />
    </div>
  );
}

function MainContent() {
  const { activeNav } = useInventory();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased flex flex-col">
      {/* Sidebar (Dark Navy) */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col flex-1 min-w-0">
        {/* Top Header */}
        <Header setMobileOpen={setMobileOpen} />

        {/* Page Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeNav === 'dashboard' && <DashboardView />}
          {activeNav === 'catalogue' && <PartsCatalogueView />}
          {activeNav === 'stock-in' && <StockInView />}
          {activeNav === 'stock-out' && <StockOutView />}
          {activeNav === 'workshop' && <WorkshopView />}
          {activeNav === 'employees' && <EmployeesView />}
          {activeNav === 'suppliers' && <SuppliersView />}
          {activeNav === 'reports' && <ReportsView />}
          {activeNav === 'settings' && <SettingsView />}
        </main>

        {/* Bottom Automotive Footer */}
        <footer className="mt-auto border-t border-slate-200/80 bg-white px-4 sm:px-6 py-4 text-xs text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">BikeStock ERP</span>
              <span>• Premium Motorcycle Showroom & Servicing Inventory Management</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                System Operational
              </span>
              <span>•</span>
              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold">
                DEMO ENVIRONMENT
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Global Modals & Toast Container */}
      <StockInModal />
      <StockOutModal />
      <ToastContainer />
    </div>
  );
}

export default function Home() {
  return (
    <InventoryProvider>
      <MainContent />
    </InventoryProvider>
  );
}
