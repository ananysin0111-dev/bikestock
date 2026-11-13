'use client';

import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { Icons } from './Icons';

export function ToastContainer() {
  const { toasts, dismissToast } = useInventory();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-xl backdrop-blur-md transition-all duration-300 transform translate-y-0 ${
              isSuccess
                ? 'bg-slate-900/95 border-emerald-500/50 text-white shadow-emerald-950/20'
                : isError
                ? 'bg-red-950/95 border-red-500/50 text-white shadow-red-950/30'
                : isWarning
                ? 'bg-amber-950/95 border-amber-500/50 text-white shadow-amber-950/30'
                : 'bg-slate-900/95 border-sky-500/50 text-white shadow-slate-950/30'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess && <Icons.CheckCircle2 size={18} className="text-emerald-400" />}
              {isError && <Icons.AlertTriangle size={18} className="text-red-400" />}
              {isWarning && <Icons.AlertTriangle size={18} className="text-amber-400" />}
              {toast.type === 'info' && <Icons.Layers size={18} className="text-sky-400" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold tracking-wide text-white">{toast.title}</h4>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/10 text-slate-300">DEMO</span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>
            </div>

            <button
              onClick={() => dismissToast(toast.id)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <Icons.X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

