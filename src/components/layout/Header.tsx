'use client';

import React, { useState } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { BikeBrand } from '../../types';
import { BIKE_BRANDS } from '../../data/mockData';
import { Icons } from '../ui/Icons';

interface HeaderProps {
  setMobileOpen: (open: boolean) => void;
}

export function Header({ setMobileOpen }: HeaderProps) {
  const { 
    selectedBrandFilter, 
    setSelectedBrandFilter, 
    searchQuery, 
    setSearchQuery,
    setIsStockInModalOpen,
    setIsStockOutModalOpen,
    stats,
    setActiveNav,
    parts
  } = useInventory();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const lowStockParts = parts.filter((p) => p.stock <= p.minThreshold);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3.5 transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Left Side: Mobile Menu Button & Location Info */}
        <div className="flex items-center justify-between lg:justify-start gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden"
            >
              <Icons.Menu size={20} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                  <span>BikeStock Hub</span>
                  <span className="text-xs font-normal text-slate-500 hidden sm:inline">• Central Flagship Workshop #04</span>
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  DEMO DATA
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Authorised Multi-Brand OEM Spare Parts & Service Inventory
              </p>
            </div>
          </div>

          {/* Quick Action Mobile Buttons */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setIsStockInModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
            >
              <Icons.Plus size={14} />
              <span>In</span>
            </button>
            <button
              onClick={() => setIsStockOutModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1"
            >
              <Icons.Plus size={14} />
              <span>Out</span>
            </button>
          </div>
        </div>

        {/* Right Side: Search, Brand Filter, Quick Actions, Notifications */}
        <div className="flex flex-wrap items-center gap-2.5 justify-between lg:justify-end">
          {/* Search Bar */}
          <div className="relative flex-1 sm:w-64 max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Icons.Search size={16} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SKU, part, model..."
              className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
              >
                <Icons.X size={14} />
              </button>
            )}
          </div>

          {/* Brand Quick Selector */}
          <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setSelectedBrandFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedBrandFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Brands
            </button>
            {BIKE_BRANDS.map((brand) => (
              <button
                key={brand}
                onClick={() => setSelectedBrandFilter(brand)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                  selectedBrandFilter === brand
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {brand}
              </button>
            ))}
          </div>

          {/* Quick Action Buttons (Desktop) */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              onClick={() => setIsStockInModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:shadow transition-all"
            >
              <Icons.Plus size={15} />
              <span>Stock In (GRN)</span>
            </button>
            <button
              onClick={() => setIsStockOutModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:shadow transition-all"
            >
              <Icons.Plus size={15} />
              <span>Stock Out (OTC)</span>
            </button>
          </div>

          {/* Notifications Bell Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="relative p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              aria-label="Alerts"
            >
              <Icons.Bell size={18} />
              {stats.lowStockCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white shadow-xs">
                  {stats.lowStockCount}
                </span>
              )}
            </button>

            {/* Dropdown Menu */}
            {isNotificationsOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsNotificationsOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Inventory Alert Center</h3>
                      <p className="text-xs text-slate-500">
                        {stats.lowStockCount} parts currently below safety threshold
                      </p>
                    </div>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                      ACTION REQUIRED
                    </span>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {lowStockParts.length === 0 ? (
                      <div className="p-6 text-center text-slate-500 text-xs">
                        All spare parts are within healthy stock levels.
                      </div>
                    ) : (
                      lowStockParts.map((part) => (
                        <div key={part.id} className="p-3.5 hover:bg-slate-50 transition-colors">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-slate-900">{part.name}</span>
                                <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1 rounded">
                                  {part.sku}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Fits {part.brand} {part.compatibleModels[0]} • Loc: {part.location.rack}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-xs font-bold text-red-600">{part.stock} left</span>
                              <span className="block text-[10px] text-slate-400">Min: {part.minThreshold}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
                    <button
                      onClick={() => {
                        setIsNotificationsOpen(false);
                        setActiveNav('catalogue');
                      }}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                    >
                      View All in Parts Catalogue →
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Brand Pills */}
      <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pt-2.5 pb-0.5 scrollbar-none">
        <button
          onClick={() => setSelectedBrandFilter('ALL')}
          className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
            selectedBrandFilter === 'ALL'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          All Brands
        </button>
        {BIKE_BRANDS.map((brand) => (
          <button
            key={brand}
            onClick={() => setSelectedBrandFilter(brand)}
            className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              selectedBrandFilter === brand
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {brand}
          </button>
        ))}
      </div>
    </header>
  );
}

