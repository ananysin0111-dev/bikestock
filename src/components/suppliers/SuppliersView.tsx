'use client';

import React from 'react';
import { SUPPLIERS } from '../../data/mockData';
import { Icons } from '../ui/Icons';

export function SuppliersView() {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-blue-50 text-blue-700">
            <Icons.Suppliers size={20} />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              OEM Authorized Parts Suppliers & Vendors
            </h2>
            <p className="text-xs text-slate-500">
              Verified tier-1 component suppliers, delivery SLAs, and purchase order status
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
            {SUPPLIERS.length} Preferred OEM Vendors
          </span>
        </div>
      </div>

      {/* Supplier Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SUPPLIERS.map((sup) => (
          <div
            key={sup.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {sup.code}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-2">{sup.name}</h3>
                  <p className="text-xs text-emerald-700 font-semibold">{sup.brandAffiliation}</p>
                </div>

                <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 text-amber-900 text-xs font-bold font-mono">
                  ★ {sup.rating}
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                {sup.categorySpecialty}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span className="text-slate-400">Point of Contact:</span>
                  <span className="font-medium text-slate-800">{sup.contactPerson}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span className="text-slate-400">Phone:</span>
                  <span className="font-mono text-slate-800">{sup.phone}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span className="text-slate-400">Email:</span>
                  <span className="text-slate-800 truncate max-w-[170px]">{sup.email}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span className="text-slate-400">Average SLA:</span>
                  <span className="font-bold text-slate-900 font-mono">{sup.leadTimeDays} Days</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-mono">
                {sup.outstandingOrdersCount} Active POs
              </span>

              <button
                onClick={() => alert(`Simulated PO initiated for ${sup.name}`)}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors"
              >
                Create PO
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

