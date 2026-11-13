'use client';

import React, { useState, useEffect } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { Icons } from '../ui/Icons';

export function StockOutModal() {
  const {
    isStockOutModalOpen,
    setIsStockOutModalOpen,
    parts,
    preselectedPartForModal,
    setPreselectedPartForModal,
    performStockOut
  } = useInventory();

  const [selectedPartId, setSelectedPartId] = useState<string>(parts[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('Walk-in Customer');
  const [vehicleNo, setVehicleNo] = useState<string>('MH 02 CZ 4402');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [notes, setNotes] = useState<string>('Over-the-counter spare retail sale');

  useEffect(() => {
    if (preselectedPartForModal) {
      setSelectedPartId(preselectedPartForModal.id);
    } else if (parts[0]) {
      setSelectedPartId(parts[0].id);
    }
    setInvoiceNumber(`INV-2026-${Math.floor(4000 + Math.random() * 5000)}`);
  }, [preselectedPartForModal, isStockOutModalOpen, parts]);

  if (!isStockOutModalOpen) return null;

  const activePart = parts.find((p) => p.id === selectedPartId) || parts[0];
  const subtotal = activePart ? activePart.unitPrice * quantity : 0;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePart || quantity <= 0) return;

    const ok = performStockOut(activePart.id, Number(quantity), customerName, vehicleNo, invoiceNumber, notes);
    if (ok) {
      setIsStockOutModalOpen(false);
      setPreselectedPartForModal(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6">
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <Icons.StockOut size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Over-The-Counter Sale (Stock Out)</h3>
              <p className="text-xs text-slate-500">Dispense spare parts and generate tax receipt</p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsStockOutModalOpen(false);
              setPreselectedPartForModal(null);
            }}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
          >
            <Icons.X size={18} />
          </button>
        </div>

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
                  [{p.brand}] {p.name} ({p.sku}) - {p.stock > 0 ? `Stock: ${p.stock}` : 'OUT OF STOCK'}
                </option>
              ))}
            </select>
          </div>

          {activePart && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between text-[11px] font-mono">
              <span className="text-slate-500">
                Location: <strong className="text-slate-900">{activePart.location.rack} / {activePart.location.bin}</strong>
              </span>
              <span className="text-slate-500">
                Available: <strong className="text-emerald-700">{activePart.stock} units</strong>
              </span>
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
                Vehicle Reg Number
              </label>
              <input
                type="text"
                value={vehicleNo}
                onChange={(e) => setVehicleNo(e.target.value)}
                placeholder="MH 02 AA 1234"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Customer Name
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
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal ({quantity}x @ ₹{activePart?.unitPrice || 0}):</span>
              <span className="font-mono font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST (18% included):</span>
              <span className="font-mono text-slate-500">₹{gst.toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-1.5 border-t border-indigo-200 flex justify-between font-bold text-slate-900">
              <span>Total Invoice Amount:</span>
              <span className="font-mono text-indigo-900 font-extrabold text-sm">
                ₹{total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsStockOutModalOpen(false);
                setPreselectedPartForModal(null);
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!activePart || activePart.stock < quantity}
              className={`px-4 py-2 rounded-xl text-white font-semibold shadow-xs ${
                !activePart || activePart.stock < quantity
                  ? 'bg-slate-300 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              Confirm Sale & Dispense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

