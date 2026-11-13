'use client';

import React from 'react';
import { EMPLOYEES, BRAND_THEMES } from '../../data/mockData';
import { Icons } from '../ui/Icons';

export function EmployeesView() {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-slate-100 text-slate-800">
            <Icons.Employees size={20} />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Workshop Technicians & Inventory Staff
            </h2>
            <p className="text-xs text-slate-500">
              Assigned floor technicians, storekeepers, and brand certifications
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
            {EMPLOYEES.length} Active On Shift
          </span>
        </div>
      </div>

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {EMPLOYEES.map((emp) => (
          <div
            key={emp.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    {emp.avatarInitials}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{emp.name}</h3>
                    <p className="text-xs text-emerald-700 font-semibold">{emp.role}</p>
                  </div>
                </div>

                <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                  {emp.employeeCode}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Brand Certifications</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {emp.brandSpecialties.map((brand) => {
                      const theme = BRAND_THEMES[brand];
                      return (
                        <span
                          key={brand}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.borderCol} ${theme.badgeBg}`}
                        >
                          {brand}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex justify-between text-slate-600">
                  <span className="text-slate-400">Shift Schedule:</span>
                  <span className="font-medium text-slate-800">{emp.shift}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-center text-xs font-mono">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase block">Active Jobs</span>
                <span className="font-extrabold text-slate-900 text-sm">{emp.activeJobCards}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase block">Parts Requisitioned</span>
                <span className="font-extrabold text-emerald-700 text-sm">{emp.partsIssuedToday}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

