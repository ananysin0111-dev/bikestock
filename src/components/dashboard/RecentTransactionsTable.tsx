'use client';

import React, { useState } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { TransactionType } from '../../types';
import { BRAND_THEMES } from '../../data/mockData';
import { Icons } from '../ui/Icons';

export function RecentTransactionsTable() {
  const { transactions } = useInventory();
  const [filterType, setFilterType] = useState<TransactionType | 'ALL'>('ALL');

  const filteredTransactions = transactions.filter((tx) => {
    if (filterType === 'ALL') return true;
    return tx.type === filterType;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">Recent Inventory Transactions</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit trail of goods received, counter billings, and workshop job requisitions
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterType === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterType('STOCK_IN')}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterType === 'STOCK_IN'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stock In
          </button>
          <button
            onClick={() => setFilterType('STOCK_OUT')}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterType === 'STOCK_OUT'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Stock Out (OTC)
          </button>
          <button
            onClick={() => setFilterType('WORKSHOP_JOB')}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterType === 'WORKSHOP_JOB'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Workshop
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-mono uppercase tracking-wider text-slate-400">
              <th className="pb-3 font-semibold">Ref & Time</th>
              <th className="pb-3 font-semibold">Type</th>
              <th className="pb-3 font-semibold">Part Name & SKU</th>
              <th className="pb-3 font-semibold">Brand / Model</th>
              <th className="pb-3 font-semibold text-center">Qty</th>
              <th className="pb-3 font-semibold">Value</th>
              <th className="pb-3 font-semibold text-right">Operator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredTransactions.slice(0, 8).map((tx) => {
              const brandTheme = BRAND_THEMES[tx.brand];

              let typeBadgeClass = 'bg-slate-100 text-slate-700';
              let typeLabel = 'Transaction';
              let typeIcon = <Icons.Package size={12} />;

              if (tx.type === 'STOCK_IN') {
                typeBadgeClass = 'bg-emerald-100 text-emerald-800 border border-emerald-200';
                typeLabel = 'Stock In (GRN)';
                typeIcon = <Icons.StockIn size={12} className="text-emerald-700" />;
              } else if (tx.type === 'STOCK_OUT') {
                typeBadgeClass = 'bg-indigo-100 text-indigo-800 border border-indigo-200';
                typeLabel = 'Counter Sale';
                typeIcon = <Icons.StockOut size={12} className="text-indigo-700" />;
              } else if (tx.type === 'WORKSHOP_JOB') {
                typeBadgeClass = 'bg-teal-100 text-teal-800 border border-teal-200';
                typeLabel = 'Workshop Job';
                typeIcon = <Icons.Workshop size={12} className="text-teal-700" />;
              }

              return (
                <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 pr-3">
                    <div className="flex flex-col">
                      <span className="font-mono font-bold text-slate-900">{tx.referenceNumber}</span>
                      <span className="text-[11px] text-slate-400">{tx.timestamp}</span>
                    </div>
                  </td>

                  <td className="py-3 pr-3">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${typeBadgeClass}`}>
                      {typeIcon}
                      <span>{typeLabel}</span>
                    </span>
                  </td>

                  <td className="py-3 pr-3">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900 line-clamp-1">{tx.partName}</span>
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1 rounded w-max mt-0.5">
                        {tx.partSku}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 pr-3">
                    <div className="flex flex-col">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full w-max border ${brandTheme.borderCol} ${brandTheme.badgeBg}`}
                      >
                        {tx.brand}
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[120px]">
                        {tx.model}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 pr-3 text-center">
                    <span
                      className={`font-mono font-bold ${
                        tx.type === 'STOCK_IN' ? 'text-emerald-700' : 'text-slate-800'
                      }`}
                    >
                      {tx.type === 'STOCK_IN' ? `+${tx.quantity}` : `-${tx.quantity}`}
                    </span>
                  </td>

                  <td className="py-3 pr-3">
                    <div className="flex flex-col">
                      <span className="font-mono font-bold text-slate-900">
                        ₹{tx.totalAmount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        @ ₹{tx.unitPrice}/u
                      </span>
                    </div>
                  </td>

                  <td className="py-3 text-right">
                    <div className="flex flex-col items-end">
                      <span className="text-slate-700 font-medium">{tx.operatorName}</span>
                      <span className="text-[10px] text-slate-400">{tx.notes}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

