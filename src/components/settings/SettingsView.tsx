'use client';

import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { Icons } from '../ui/Icons';

export function SettingsView() {
  const { resetToDemoDefaults, addToast } = useInventory();

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    addToast({
      type: 'success',
      title: 'Settings Saved (DEMO)',
      message: 'Showroom preferences and alert thresholds have been saved successfully.'
    });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-slate-100 text-slate-800">
            <Icons.Settings size={20} />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              System Settings & Showroom Configuration
            </h2>
            <p className="text-xs text-slate-500">
              Configure inventory thresholds, currency symbols, and workshop bay allocations
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight pb-3 border-b border-slate-100">
            Showroom & Dealership Parameters
          </h3>

          <form onSubmit={handleSavePreferences} className="mt-4 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Facility Name
                </label>
                <input
                  type="text"
                  defaultValue="BikeStock Central Flagship - Showroom & Workshop #04"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Dealer OEM Code
                </label>
                <input
                  type="text"
                  defaultValue="DL-MUM-400012-OEM"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Default Low Stock Threshold
                </label>
                <input
                  type="number"
                  defaultValue={10}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Standard GST Tax (%)
                </label>
                <input
                  type="number"
                  defaultValue={18}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Active Hydraulic Bays
                </label>
                <input
                  type="number"
                  defaultValue={6}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-xs"
              >
                Save Configuration Preferences
              </button>
            </div>
          </form>
        </div>

        {/* Right Card: Demo Management */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <span className="p-2 rounded-xl bg-amber-50 text-amber-700">
                <Icons.RefreshCw size={18} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Demo Environment Control</h3>
                <span className="text-[10px] font-mono uppercase text-slate-400">STATE MANAGEMENT</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              BikeStock runs with fully interactive client-side demo state. Stock In, Stock Out, and Workshop bay requisitions dynamically update the inventory ledger.
            </p>

            <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 space-y-1 font-mono text-[11px]">
              <div>• 5 OEM Networks (Hero, Honda, Bajaj, TVS, RE)</div>
              <div>• 26 Realistic Motorcycle Models</div>
              <div>• 6 Interactive Service Bays</div>
              <div>• 100% Genuine OEM SKU Coding</div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <button
              onClick={resetToDemoDefaults}
              className="w-full py-2.5 rounded-xl border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Icons.RefreshCw size={14} />
              <span>Reset Demo to Factory State</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

