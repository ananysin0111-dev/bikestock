'use client';

import React, { useState } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { Icons } from '../ui/Icons';

export function StockOutView() {
  const { parts, performStockOut, transactions, preselectedPartForModal, setPreselectedPartForModal } = useInventory();

  const [selectedPartId, setSelectedPartId] = useState<string>(preselectedPartForModal?.id || parts[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(2);
  const [customerName, setCustomerName] = useState<string>('Rajesh Joshi');
  const [vehicleNo, setVehicleNo] = useState<string>('MH 04 AB 8840');
  const [invoiceNumber, setInvoiceNumber] = useState<string>(`INV-2026-${Math.floor(4000 + Math.random() * 5000)}`);
  const [notes, setNotes] = useState<string>('Counter cash purchase - walk-in customer');

  const activePart = parts.find((p) => p.id === selectedPartId) || parts[0];

  const subtotal = activePart ? activePart.unitPrice * quantity : 0;
  const gst = Math.round(subtotal * 0.18);
  const totalWithTax = subtotal + gst;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePart || quantity <= 0) return;

    const success = performStockOut(activePart.id, Number(quantity), customerName, vehicleNo, invoiceNumber, notes);

    if (success) {
      setInvoiceNumber(`INV-2026-${Math.floor(4000 + Math.random() * 5000)}`);
      setPreselectedPartForModal(null);
    }
  };

  const handleSimulateQuickSale = () => {
    const inStockParts = parts.filter((p) => p.stock > 3);
    if (inStockParts.length === 0) return;
    const randomPart = inStockParts[Math.floor(Math.random() * inStockParts.length)];

    performStockOut(
      randomPart.id,
      2,
      'Express Walk-In Customer',
      'KA 05 MN 1290',
      `INV-OTC-${Math.floor(100 + Math.random() * 900)}`,
      'Instant OTC simulation sale'
    );
  };

  const stockOutTransactions = transactions.filter((t) => t.type === 'STOCK_OUT');

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700">
            <Icons.StockOut size={20} />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Stock Out & Over-The-Counter Billing
            </h2>
            <p className="text-xs text-slate-500">
              Dispense genuine motorcycle spares directly to walk-in customers and local repair garages
            </p>
          </div>
        </div>

        <button
          onClick={handleSimulateQuickSale}
          className="px-3.5 py-2 rounded-xl border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Icons.RefreshCw size={14} />
          <span>+ Simulate Counter Sale</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs lg:col-span-1">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight pb-3 border-b border-slate-100 flex items-center gap-2">
            <span>Counter Invoice Generation</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 font-semibold">
              POS BILLING
            </span>
          </h3>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Select Spare Part
              </label>
              <select
                value={selectedPartId}
                onChange={(e) => setSelectedPartId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                {parts.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                    [{p.brand}] {p.name} ({p.sku}) - {p.stock > 0 ? `In Stock: ${p.stock}` : 'OUT OF STOCK'}
                  </option>
                ))}
              </select>
            </div>

            {activePart && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Storage Location:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {activePart.location.rack} / {activePart.location.bin}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Available Balance:</span>
                  <span className={`font-mono font-bold ${activePart.stock <= activePart.minThreshold ? 'text-red-600' : 'text-emerald-700'}`}>
                    {activePart.stock} {activePart.unitOfMeasure}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Unit MRP:</span>
                  <span className="font-mono font-bold text-slate-900">
                    ₹{activePart.unitPrice.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Dispense Qty
                </label>
                <input
                  type="number"
                  min="1"
                  max={activePart ? activePart.stock : 100}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Vehicle Reg #
                </label>
                <input
                  type="text"
                  value={vehicleNo}
                  onChange={(e) => setVehicleNo(e.target.value)}
                  placeholder="e.g. DL 03 AX 9912"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Customer Name / Garage
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Invoice Reference #
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                required
              />
            </div>

            {/* Bill Summary Preview */}
            <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({quantity} items):</span>
                <span className="font-mono font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (18% inclusive):</span>
                <span className="font-mono text-slate-500">₹{gst.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-1.5 border-t border-indigo-200 flex justify-between font-bold text-slate-900 text-sm">
                <span>Net Payable:</span>
                <span className="font-mono text-indigo-900">₹{totalWithTax.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={!activePart || activePart.stock < quantity}
              className={`w-full py-2.5 rounded-xl text-white font-semibold text-xs transition-colors shadow-sm ${
                !activePart || activePart.stock < quantity
                  ? 'bg-slate-300 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {activePart && activePart.stock < quantity
                ? 'Insufficient Stock Available'
                : 'Confirm & Generate Tax Invoice'}
            </button>
          </form>
        </div>

        {/* Right Ledger */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Today's Counter Dispatches</h3>
              <span className="text-xs text-slate-500 font-mono">
                {stockOutTransactions.length} OTC Invoices
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    <th className="pb-3 font-semibold">Invoice & Time</th>
                    <th className="pb-3 font-semibold">Part Sold</th>
                    <th className="pb-3 font-semibold">Customer / Bike</th>
                    <th className="pb-3 font-semibold text-center">Qty Sold</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold text-right">Desk Operator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockOutTransactions.map((tx) => (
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
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-slate-800">{tx.model}</span>
                          <span className="text-[11px] text-slate-500">{tx.notes}</span>
                        </div>
                      </td>

                      <td className="py-3 pr-3 text-center">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                          -{tx.quantity}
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
            <span>Direct OTC sales are synchronized immediately with core inventory balances</span>
            <span className="font-mono text-[11px] text-indigo-700 font-semibold">Tax Invoice Compliant</span>
          </div>
        </div>
      </div>
    </div>
  );
}

