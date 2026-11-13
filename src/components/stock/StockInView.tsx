'use client';

import React, { useState } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { SUPPLIERS } from '../../data/mockData';
import { Icons } from '../ui/Icons';

export function StockInView() {
  const { parts, performStockIn, transactions, preselectedPartForModal, setPreselectedPartForModal } = useInventory();

  const [selectedPartId, setSelectedPartId] = useState<string>(preselectedPartForModal?.id || parts[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(20);
  const [unitCost, setUnitCost] = useState<number>(parts[0]?.costPrice || 350);
  const [supplierName, setSupplierName] = useState<string>(SUPPLIERS[0]?.name || 'Hero MotoCorp Genuine Spares Hub');
  const [grnNumber, setGrnNumber] = useState<string>(`GRN-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [notes, setNotes] = useState<string>('Standard replenishment delivery from regional OEM warehouse');

  const activePart = parts.find((p) => p.id === selectedPartId) || parts[0];

  const handlePartChange = (id: string) => {
    setSelectedPartId(id);
    const p = parts.find((item) => item.id === id);
    if (p) {
      setUnitCost(p.costPrice);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePart || quantity <= 0) return;

    performStockIn(activePart.id, Number(quantity), Number(unitCost), supplierName, grnNumber, notes);

    // Reset with new GRN
    setGrnNumber(`GRN-2026-${Math.floor(1000 + Math.random() * 9000)}`);
    setPreselectedPartForModal(null);
  };

  const handleQuickDemoInflow = () => {
    const randomPart = parts[Math.floor(Math.random() * parts.length)];
    const randomQty = Math.floor(10 + Math.random() * 30);
    performStockIn(
      randomPart.id,
      randomQty,
      randomPart.costPrice,
      randomPart.supplierName,
      `GRN-DEMO-${Math.floor(100 + Math.random() * 900)}`,
      'Instant Demo Consignment Shipment Inflow'
    );
  };

  // Filter only Stock In transactions
  const stockInTransactions = transactions.filter((t) => t.type === 'STOCK_IN');

  return (
    <div className="space-y-6">
      {/* Page Title & Demo Helper */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Icons.StockIn size={20} />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Goods Received Note (GRN) & Stock In
              </h2>
              <p className="text-xs text-slate-500">
                Log authorized OEM shipments, inspect bin allotments, and update inventory counts
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleQuickDemoInflow}
          className="px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Icons.RefreshCw size={14} />
          <span>+ Quick Demo Shipment</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 1-col: Entry Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs lg:col-span-1">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight pb-3 border-b border-slate-100 flex items-center gap-2">
            <span>New Consignment Entry</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
              GRN INVOICE
            </span>
          </h3>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Target Spare Part
              </label>
              <select
                value={selectedPartId}
                onChange={(e) => handlePartChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              >
                {parts.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.brand}] {p.name} ({p.sku}) - Cur: {p.stock}
                  </option>
                ))}
              </select>
            </div>

            {activePart && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Target Shelf:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {activePart.location.rack} / {activePart.location.bin}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Current Stock:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {activePart.stock} / {activePart.maxCapacity} Max
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Quantity to Inflow
                </label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Unit Cost (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  value={unitCost}
                  onChange={(e) => setUnitCost(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Authorized Supplier
              </label>
              <select
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              >
                {SUPPLIERS.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                GRN / Challan Number
              </label>
              <input
                type="text"
                value={grnNumber}
                onChange={(e) => setGrnNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Consignment Remarks
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Batch number, delivery van notes..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Total Inflow Value preview */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-slate-500 font-medium">Total Consignment Cost:</span>
              <span className="text-base font-extrabold font-mono text-emerald-700">
                ₹{(quantity * unitCost).toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm"
            >
              Confirm Goods Receipt & Update Stock
            </button>
          </form>
        </div>

        {/* Right 2-cols: Recent GRN Inflow Ledger */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Recent Goods Inflow Log</h3>
              <span className="text-xs text-slate-500 font-mono">
                {stockInTransactions.length} Verified Consignments
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    <th className="pb-3 font-semibold">GRN & Date</th>
                    <th className="pb-3 font-semibold">Spare Part / SKU</th>
                    <th className="pb-3 font-semibold">OEM Brand</th>
                    <th className="pb-3 font-semibold text-center">Inflow Qty</th>
                    <th className="pb-3 font-semibold">Total Cost</th>
                    <th className="pb-3 font-semibold text-right">Receiver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockInTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 pr-3">
                        <div className="flex flex-col">
                          <span className="font-mono font-bold text-slate-900">{tx.referenceNumber}</span>
                          <span className="text-[11px] text-slate-400">{tx.timestamp}</span>
                        </div>
                      </td>

                      <td className="py-3 pr-3">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{tx.partName}</span>
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1 rounded w-max mt-0.5">
                            {tx.partSku}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 pr-3">
                        <span className="text-xs font-medium text-slate-700">{tx.brand}</span>
                      </td>

                      <td className="py-3 pr-3 text-center">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          +{tx.quantity}
                        </span>
                      </td>

                      <td className="py-3 pr-3 font-mono font-bold text-slate-900">
                        ₹{tx.totalAmount.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3 text-right">
                        <span className="text-slate-600 font-medium">{tx.operatorName}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>All consignments undergo 100% barcode validation before bin placement</span>
            <span className="font-mono text-[11px] text-emerald-700 font-semibold">Quality Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
}

