'use client';

import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { SparePart } from '../../types';
import { BRAND_THEMES } from '../../data/mockData';
import { Icons } from '../ui/Icons';

interface DeletePartConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  part: SparePart | null;
}

export function DeletePartConfirmModal({ isOpen, onClose, part }: DeletePartConfirmModalProps) {
  const { deletePart } = useInventory();

  if (!isOpen || !part) return null;

  const brandTheme = BRAND_THEMES[part.brand];

  const handleConfirm = () => {
    deletePart(part.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-xs">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-2xl bg-red-100 text-red-600 shrink-0">
            <Icons.Trash size={22} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Delete Spare Part?</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              This action will permanently delete this item from the catalogue and live inventory ledger.
            </p>
          </div>
        </div>

        {/* Part Details Summary Card */}
        <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-slate-900 text-sm">{part.sku}</span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${brandTheme.borderCol} ${brandTheme.badgeBg}`}
            >
              {part.brand}
            </span>
          </div>

          <p className="font-bold text-slate-800 text-xs">{part.name}</p>

          <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-600">
            <div>
              <span className="text-slate-400 block text-[10px]">CATEGORY</span>
              <span className="font-semibold text-slate-800">{part.category}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">CURRENT STOCK</span>
              <span className="font-extrabold text-slate-900">{part.stock} {part.unitOfMeasure}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
          <strong>Notice:</strong> If this part is referenced in active job cards or recent transactions, removing it will adjust current book valuation and available stock totals.
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-xs transition-colors"
          >
            Yes, Delete Part
          </button>
        </div>
      </div>
    </div>
  );
}

