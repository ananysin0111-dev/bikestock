'use client';

import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { NavItemKey } from '../../types';
import { Icons } from '../ui/Icons';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function Sidebar({ mobileOpen, setMobileOpen }: SidebarProps) {
  const { activeNav, setActiveNav, stats, workshopBays } = useInventory();

  const activeBaysCount = workshopBays.filter((b) => b.status === 'OCCUPIED').length;

  const navItems: { key: NavItemKey; label: string; icon: React.ReactNode; badge?: string | number; badgeColor?: string }[] = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: <Icons.Dashboard size={19} />
    },
    {
      key: 'catalogue',
      label: 'Parts Catalogue',
      icon: <Icons.Catalogue size={19} />,
      badge: stats.lowStockCount > 0 ? `${stats.lowStockCount} Alert` : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
    },
    {
      key: 'stock-in',
      label: 'Stock In',
      icon: <Icons.StockIn size={19} />,
      badge: '+GRN',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
    },
    {
      key: 'stock-out',
      label: 'Stock Out',
      icon: <Icons.StockOut size={19} />,
      badge: 'OTC',
      badgeColor: 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
    },
    {
      key: 'workshop',
      label: 'Workshop',
      icon: <Icons.Workshop size={19} />,
      badge: `${activeBaysCount} Active`,
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
    },
    {
      key: 'employees',
      label: 'Employees',
      icon: <Icons.Employees size={19} />
    },
    {
      key: 'suppliers',
      label: 'Suppliers',
      icon: <Icons.Suppliers size={19} />
    },
    {
      key: 'reports',
      label: 'Reports',
      icon: <Icons.Reports size={19} />
    },
    {
      key: 'settings',
      label: 'Settings',
      icon: <Icons.Settings size={19} />
    }
  ];

  const handleNavClick = (key: NavItemKey) => {
    setActiveNav(key);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0A1128] border-r border-[#1B2845] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 px-5 flex items-center justify-between border-b border-[#1B2845] bg-[#070D1F]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-[#0A1128] rounded-[10px] flex items-center justify-center">
                <Icons.Motorcycle size={22} className="text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-wider text-white">BikeStock</span>
                <span className="text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-semibold border border-emerald-500/30">
                  ERP
                </span>
              </div>
              <p className="text-[11px] text-slate-400 tracking-tight font-medium">Spares & Service Hub</p>
            </div>
          </div>

          {/* Close button for mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
          >
            <Icons.X size={18} />
          </button>
        </div>

        {/* Demo Mode Watermark / Environment Chip */}
        <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wide">Live Demo Hub</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">v2.4</span>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            Main Navigation
          </div>

          {navItems.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleNavClick(item.key)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 text-white border-l-4 border-emerald-400 shadow-md shadow-emerald-950/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#121E3A]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`transition-colors ${
                      isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Brand Support Status Footer */}
        <div className="p-4 border-t border-[#1B2845] bg-[#070D1F]">
          <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-2">Supported OEMs</div>
          <div className="flex flex-wrap gap-1.5">
            {['Hero', 'Honda', 'Bajaj', 'TVS', 'RE'].map((brand) => (
              <span
                key={brand}
                className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60"
              >
                {brand}
              </span>
            ))}
          </div>

          {/* Current Operator Card */}
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-semibold text-xs flex items-center justify-center">
              VS
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">Vikram Sharma</p>
              <p className="text-[10px] text-slate-400 truncate">Inventory & Workshop Mgr</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-400" title="Active on duty"></div>
          </div>
        </div>
      </aside>
    </>
  );
}

