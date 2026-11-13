'use client';

import React, { useState } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { BRAND_THEMES } from '../../data/mockData';
import { WorkshopBay } from '../../types';
import { Icons } from '../ui/Icons';

export function WorkshopView() {
  const { workshopBays, parts, issuePartToBay } = useInventory();

  const [selectedBayForPartIssue, setSelectedBayForPartIssue] = useState<string | null>(null);
  const [partIdToIssue, setPartIdToIssue] = useState<string>(parts[0]?.id || '');
  const [issueQty, setIssueQty] = useState<number>(1);

  const activeBays = workshopBays.filter((b) => b.status === 'OCCUPIED');
  const availableBays = workshopBays.filter((b) => b.status === 'AVAILABLE');

  const handleIssuePartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBayForPartIssue || !partIdToIssue || issueQty <= 0) return;

    const ok = issuePartToBay(selectedBayForPartIssue, partIdToIssue, Number(issueQty));
    if (ok) {
      setSelectedBayForPartIssue(null);
      setIssueQty(1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workshop Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-teal-50 text-teal-700">
              <Icons.Workshop size={20} />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Workshop Service Bays & Job Cards
              </h2>
              <p className="text-xs text-slate-500">
                Floor management, technician allocations, and direct parts requisitions per job card
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 font-semibold border border-teal-200">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
              {activeBays.length} Bays In Service
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
              {availableBays.length} Available
            </span>
          </div>
        </div>
      </div>

      {/* 6-Bay Visual Floor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workshopBays.map((bay) => {
          const isOccupied = bay.status === 'OCCUPIED';
          const jc = bay.currentJobCard;
          const brandTheme = jc ? BRAND_THEMES[jc.brand] : null;

          const partsTotal = jc
            ? jc.partsConsumed.reduce((acc, p) => acc + p.total, 0)
            : 0;

          return (
            <div
              key={bay.id}
              className={`rounded-2xl border transition-all p-5 flex flex-col justify-between ${
                isOccupied
                  ? 'bg-white border-slate-200 shadow-xs hover:shadow-md'
                  : 'bg-slate-50/80 border-dashed border-slate-300'
              }`}
            >
              <div>
                {/* Bay Top Row */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold font-mono text-slate-900">
                      BAY #{bay.bayNumber}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">({bay.name.split(' ')[2] || 'Pit'})</span>
                  </div>

                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      isOccupied
                        ? 'bg-teal-50 text-teal-700 border border-teal-200'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isOccupied ? 'ACTIVE SERVICE' : 'EMPTY BAY'}
                  </span>
                </div>

                {isOccupied && jc ? (
                  <div className="mt-3 space-y-3">
                    {/* Vehicle & Customer Info */}
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${brandTheme?.borderCol} ${brandTheme?.badgeBg}`}
                          >
                            {jc.brand}
                          </span>
                          <span className="text-xs font-bold text-slate-900 font-mono">
                            {jc.vehicleRegNumber}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">{jc.model}</h4>
                        <p className="text-xs text-slate-500">{jc.customerName} • {jc.customerPhone}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] font-mono text-slate-400 block">{jc.jobCardNumber}</span>
                        <span className="text-xs font-semibold text-teal-700">{jc.technicianName}</span>
                      </div>
                    </div>

                    {/* Service Type */}
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <span className="text-slate-400 font-mono text-[10px] block uppercase">Service Scope</span>
                      <span className="font-semibold text-slate-800">{jc.serviceType}</span>
                    </div>

                    {/* Consumed Parts List */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase mb-1">
                        <span>Parts Consumed ({jc.partsConsumed.length})</span>
                        <span>Total: ₹{partsTotal.toLocaleString('en-IN')}</span>
                      </div>

                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {jc.partsConsumed.map((partItem, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                          >
                            <div className="flex flex-col min-w-0 pr-2">
                              <span className="font-medium text-slate-900 truncate">
                                {partItem.name}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">
                                {partItem.sku}
                              </span>
                            </div>
                            <div className="text-right shrink-0 font-mono">
                              <span className="text-xs font-bold text-slate-800">
                                {partItem.quantity}x
                              </span>
                              <span className="block text-[10px] text-slate-400">
                                ₹{partItem.total}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-400">
                    <Icons.Workshop size={32} className="mx-auto mb-2 opacity-40 text-slate-400" />
                    <p className="text-xs font-semibold text-slate-600">Bay is currently ready</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Ready for next walk-in periodic service</p>
                  </div>
                )}
              </div>

              {/* Bay Action Footer */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                {isOccupied && jc ? (
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => setSelectedBayForPartIssue(bay.id)}
                      className="flex-1 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1 shadow-xs"
                    >
                      <Icons.Plus size={14} />
                      <span>Issue Spares to Bay</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      alert('Bay Ready: New Job Card creation simulated.');
                    }}
                    className="w-full py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs transition-colors"
                  >
                    + Assign New Job Card
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ISSUE SPARES MODAL */}
      {selectedBayForPartIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Issue Spare Part to {workshopBays.find((b) => b.id === selectedBayForPartIssue)?.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Requisition parts directly from store shelves to active technician job card
                </p>
              </div>
              <button
                onClick={() => setSelectedBayForPartIssue(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <Icons.X size={18} />
              </button>
            </div>

            <form onSubmit={handleIssuePartSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Select Inventory Part
                </label>
                <select
                  value={partIdToIssue}
                  onChange={(e) => setPartIdToIssue(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium"
                >
                  {parts.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                      [{p.brand}] {p.name} ({p.sku}) - Available: {p.stock}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 font-mono uppercase text-[11px]">
                  Quantity to Requisition
                </label>
                <input
                  type="number"
                  min="1"
                  max={parts.find((p) => p.id === partIdToIssue)?.stock || 10}
                  value={issueQty}
                  onChange={(e) => setIssueQty(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono font-bold"
                  required
                />
              </div>

              <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900">
                <p className="font-semibold text-xs">Technician Handover Policy</p>
                <p className="text-[11px] text-teal-700 mt-0.5">
                  Inventory stock is reduced immediately and bill is updated on Job Card.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedBayForPartIssue(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-xs"
                >
                  Confirm Issue & Deduct Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

