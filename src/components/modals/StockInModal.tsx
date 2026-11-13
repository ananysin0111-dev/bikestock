'use client';

import React, { useState, useEffect } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { SUPPLIERS } from '../../data/mockData';
import { Icons } from '../ui/Icons';

export function StockInModal() {
  const {
    isStockInModalOpen,
    setIsStockInModalOpen,
    parts,
    preselectedPartForModal,
    setPreselectedPartForModal,
    performStockIn
  } = useInventory();

  const [selectedPartId, setSelectedPartId] = useState<string>(parts[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(20);
  const [unitCost, setUnitCost] = useState<number>(350);
  const [supplierName, setSupplierName] = useState<string>(SUPPLIERS[0]?.name || '');
  const [grnNumber, setGrnNumber] = useState<string>('');
  const [notes, setNotes] = useState<string>('Express replenishment consignment');

  useEffect(() => {
    if (preselectedPartForModal) {
      setSelectedPartId(preselectedPartForModal.id);
      setUnitCost(preselectedPartForModal.costPrice);
      setSupplierName(preselectedPartForModal.supplierName);
    } else if (parts[0]) {
      setSelectedPartId(parts[0].id);
      setUnitCost(parts[0].costPrice);
    }
    setGrnNumber(`GRN-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  }, [preselectedPartForModal, isStockInModalOpen, parts]);

  if (!isStockInModalOpen) return null;

  const activePart = parts.find((p) => p.id === selectedPartId) || parts[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePart || quantity <= 0) return;

    performStockIn(activePart.id, Number(quantity), Number(unitCost), supplierName, grnNumber, notes);
    setIsStockInModalOpen(false);
    setPreselectedPartForModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6">
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Icons.StockIn size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Receive Stock Consignment (GRN)</h3>
              <p className="text-xs text-slate-500">Record incoming OEM spare parts consignment</p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsStockInModalOpen(false);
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
              onChange={(e) => {
                setSelectedPartId(e.target.value);
                const p = parts.find((item) => item.id === e.target.value);
                if (p) setUnitCost(p.costPrice);
              }}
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
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between text-[11px] font-mono">
              <span className="text-slate-500">
                Loc: <strong className="text-slate-900">{activePart.location.rack} / {activePart.location.bin}</strong>
              </span>
              <span className="text-slate-500">
                Current: <strong className="text-slate-900">{activePart.stock} units</strong>
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Inflow Quantity
              </label>
              <input
                type="number"
                min="1"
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                Supplier
              </label>
              <select
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {SUPPLIERS.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                GRN Reference #
              </label>
              <input
                type="text"
                value={grnNumber}
                onChange={(e) => setGrnNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                required
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between text-xs">
            <span className="text-emerald-800 font-medium">Consignment Cost Total:</span>
            <span className="font-mono font-extrabold text-emerald-900">
              ₹{(quantity * unitCost).toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsStockInModalOpen(false);
                setPreselectedPartForModal(null);
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
            >
              Confirm Goods Receipt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

