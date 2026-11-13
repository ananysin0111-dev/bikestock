'use client';

import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { BRAND_THEMES } from '../../data/mockData';
import { Icons } from '../ui/Icons';
import { SparePart } from '../../types';

export function LowStockAlertsTable() {
  const { parts, reorderLowStockItem, setIsStockInModalOpen, setPreselectedPartForModal, setActiveNav } = useInventory();

  // Filter parts below or at min threshold
  const criticalParts = parts.filter((p) => p.stock <= p.minThreshold);

  const handleQuickReceive = (part: SparePart) => {
    setPreselectedPartForModal(part);
    setIsStockInModalOpen(true);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
            <Icons.AlertTriangle size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Critical Low Stock Alerts</h3>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                DEMO DATA
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Spares currently below safety threshold requiring priority restock
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
            {criticalParts.length} SKUs Critical
          </span>
          <button
            onClick={() => setActiveNav('catalogue')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            All Parts →
          </button>
        </div>
      </div>

      {criticalParts.length === 0 ? (
        <div className="py-8 text-center text-slate-500 text-sm">
          <Icons.CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-2 opacity-80" />
          <p className="font-semibold text-slate-800">All inventory levels are healthy</p>
          <p className="text-xs text-slate-400 mt-1">No parts currently breach the minimum threshold.</p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <th className="pb-3 font-semibold">Part & OEM Code</th>
                <th className="pb-3 font-semibold">Brand & Fitment</th>
                <th className="pb-3 font-semibold">Location</th>
                <th className="pb-3 font-semibold text-center">Current / Min</th>
                <th className="pb-3 font-semibold">Unit MRP</th>
                <th className="pb-3 font-semibold text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {criticalParts.map((part) => {
                const theme = BRAND_THEMES[part.brand];
                const pct = Math.min(100, Math.round((part.stock / part.minThreshold) * 100));

                return (
                  <tr key={part.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 pr-3">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">{part.name}</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {part.sku}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">OEM: {part.oemNumber}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 pr-3">
                      <div className="flex flex-col">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full w-max border ${theme.borderCol} ${theme.badgeBg}`}
                        >
                          {part.brand}
                        </span>
                        <span className="text-[11px] text-slate-500 mt-1 truncate max-w-[150px]">
                          {part.compatibleModels[0]}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1.5 text-slate-600 font-mono text-[11px]">
                        <Icons.MapPin size={13} className="text-slate-400" />
                        <span>{part.location.rack}</span>
                        <span className="text-slate-400">/</span>
                        <span>{part.location.bin}</span>
                      </div>
                    </td>

                    <td className="py-3 pr-3 text-center">
                      <div className="inline-flex flex-col items-center">
                        <div className="flex items-baseline gap-1 font-mono">
                          <span className="font-extrabold text-sm text-red-600">{part.stock}</span>
                          <span className="text-slate-400 text-[10px]">/ {part.minThreshold}</span>
                        </div>
                        {/* Visual mini bar */}
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                          <div
                            className={`h-full rounded-full ${
                              pct < 30 ? 'bg-red-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3 pr-3 font-mono font-bold text-slate-900">
                      ₹{part.unitPrice.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => reorderLowStockItem(part.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-[11px] transition-colors"
                          title="Generate Simulated Purchase Order"
                        >
                          PO Draft
                        </button>
                        <button
                          onClick={() => handleQuickReceive(part)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition-colors"
                          title="Record Stock In GRN"
                        >
                          + GRN In
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

