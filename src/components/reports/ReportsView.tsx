'use client';

import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { BRAND_DISTRIBUTION_DATA, CATEGORY_DISTRIBUTION_DATA } from '../../data/mockData';
import { Icons } from '../ui/Icons';

export function ReportsView() {
  const { parts, addToast } = useInventory();

  const handleExportCSV = () => {
    addToast({
      type: 'success',
      title: 'Report Generated (DEMO)',
      message: 'Exported BikeStock_Inventory_Valuation_Report_Nov2026.csv with 1,482 itemized SKUs.'
    });
  };

  const totalValue = parts.reduce((acc, p) => acc + (p.stock * p.unitPrice), 0);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-purple-50 text-purple-700">
            <Icons.Reports size={20} />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Inventory & Valuation Analytics Reports
            </h2>
            <p className="text-xs text-slate-500">
              Audit summaries, fast-moving turnover ratios, and capital distribution across OEMs
            </p>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs self-start sm:self-auto"
        >
          <Icons.Download size={14} />
          <span>Export Valuation CSV (Demo)</span>
        </button>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <span className="text-[11px] font-mono uppercase text-slate-400">Total Book Value</span>
          <p className="text-2xl font-black text-slate-900 font-mono mt-1">₹1,42,80,000</p>
          <span className="text-xs text-emerald-700 font-semibold mt-1 block">+8.4% YoY Valuation</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <span className="text-[11px] font-mono uppercase text-slate-400">Inventory Turnover Ratio</span>
          <p className="text-2xl font-black text-emerald-700 font-mono mt-1">6.8x / Year</p>
          <span className="text-xs text-slate-500 mt-1 block">Industry Benchmark: 5.5x</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <span className="text-[11px] font-mono uppercase text-slate-400">Dead Stock / Non-Moving</span>
          <p className="text-2xl font-black text-amber-600 font-mono mt-1">₹1,45,000</p>
          <span className="text-xs text-slate-500 mt-1 block">Only 1.01% of total inventory</span>
        </div>
      </div>

      {/* Brand-Wise Valuation Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight pb-3 border-b border-slate-100">
            Brand Capital Distribution
          </h3>

          <div className="mt-4 space-y-3">
            {BRAND_DISTRIBUTION_DATA.map((item) => (
              <div key={item.brand} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800">{item.brand} OEM Spares</span>
                  <span className="font-mono text-slate-900">{item.value} ({item.percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight pb-3 border-b border-slate-100">
            Category Health & Availability
          </h3>

          <div className="mt-4 space-y-3">
            {CATEGORY_DISTRIBUTION_DATA.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800">{cat.category}</span>
                  <span className="font-mono text-emerald-700">{cat.healthPct}% Availability</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${cat.healthPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

