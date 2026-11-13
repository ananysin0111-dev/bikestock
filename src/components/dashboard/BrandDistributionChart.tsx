'use client';

import React, { useState } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { BRAND_DISTRIBUTION_DATA } from '../../data/mockData';
import { BikeBrand } from '../../types';

export function BrandDistributionChart() {
  const { selectedBrandFilter, setSelectedBrandFilter } = useInventory();
  const [hoveredBrand, setHoveredBrand] = useState<string | null>(null);

  const totalParts = BRAND_DISTRIBUTION_DATA.reduce((acc, b) => acc + b.count, 0);

  // SVG calculations for Donut Chart
  const size = 180;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeAngle = 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">Inventory by Bike Brand</h3>
          <p className="text-xs text-slate-500 mt-0.5">Distribution across 5 OEM networks</p>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
          {totalParts} SKUs
        </span>
      </div>

      {/* Donut and Legend */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* SVG Donut */}
        <div className="relative shrink-0 flex items-center justify-center">
          <svg width={size} height={size} className="transform -rotate-90">
            {/* Background track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#F1F5F9"
              strokeWidth={strokeWidth}
              fill="transparent"
            />

            {/* Segments */}
            {BRAND_DISTRIBUTION_DATA.map((item) => {
              const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
              const strokeDashoffset = -((cumulativeAngle / 100) * circumference);
              cumulativeAngle += item.percentage;

              const isSelected = selectedBrandFilter === item.brand;
              const isHovered = hoveredBrand === item.brand;

              return (
                <circle
                  key={item.brand}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={item.color}
                  strokeWidth={isSelected || isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredBrand(item.brand)}
                  onMouseLeave={() => setHoveredBrand(null)}
                  onClick={() => setSelectedBrandFilter(item.brand as BikeBrand)}
                />
              );
            })}
          </svg>

          {/* Center Label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-[11px] font-mono uppercase text-slate-400">Total Stock</span>
            <span className="text-xl font-extrabold text-slate-900 font-mono tracking-tight">1,482</span>
            <span className="text-[10px] text-emerald-600 font-bold">100% Genuine</span>
          </div>
        </div>

        {/* Legend List */}
        <div className="flex-1 w-full space-y-2">
          {BRAND_DISTRIBUTION_DATA.map((item) => {
            const isSelected = selectedBrandFilter === item.brand;
            return (
              <div
                key={item.brand}
                onClick={() => setSelectedBrandFilter(item.brand as BikeBrand)}
                onMouseEnter={() => setHoveredBrand(item.brand)}
                onMouseLeave={() => setHoveredBrand(null)}
                className={`p-2 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-slate-100 border border-slate-300 shadow-xs'
                    : 'hover:bg-slate-50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block leading-tight">
                      {item.brand}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{item.value}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-slate-800">
                    {item.percentage}%
                  </span>
                  <span className="text-[10px] text-slate-400 block font-mono">
                    {item.count} items
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>Click any brand to filter application data</span>
        {selectedBrandFilter !== 'ALL' && (
          <button
            onClick={() => setSelectedBrandFilter('ALL')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            Reset to All Brands
          </button>
        )}
      </div>
    </div>
  );
}

