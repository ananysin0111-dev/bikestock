'use client';

import React, { useState } from 'react';
import { WEEKLY_CHART_DATA } from '../../data/mockData';
import { Icons } from '../ui/Icons';

export function StockOverviewChart() {
  const [activeDayIndex, setActiveDayIndex] = useState<number>(WEEKLY_CHART_DATA.length - 1);
  const [timeRange, setTimeRange] = useState<'7D' | '30D'>('7D');

  const maxVal = Math.max(
    ...WEEKLY_CHART_DATA.map((d) => Math.max(d.received, d.soldCounter + d.workshopConsumed))
  );

  const activeDay = WEEKLY_CHART_DATA[activeDayIndex];

  // SVG dimensions
  const width = 640;
  const height = 220;
  const paddingX = 40;
  const paddingBottom = 30;
  const paddingTop = 20;

  const chartInnerWidth = width - paddingX * 2;
  const chartInnerHeight = height - paddingTop - paddingBottom;

  // Scale functions
  const getX = (index: number) => paddingX + (index / (WEEKLY_CHART_DATA.length - 1)) * chartInnerWidth;
  const getY = (val: number) => height - paddingBottom - (val / (maxVal * 1.15)) * chartInnerHeight;

  // Generate paths
  const receivedPoints = WEEKLY_CHART_DATA.map((d, i) => `${getX(i)},${getY(d.received)}`);
  const receivedPath = `M ${receivedPoints.join(' L ')}`;
  const receivedArea = `M ${getX(0)},${height - paddingBottom} L ${receivedPoints.join(' L ')} L ${getX(
    WEEKLY_CHART_DATA.length - 1
  )},${height - paddingBottom} Z`;

  const workshopPoints = WEEKLY_CHART_DATA.map((d, i) => `${getX(i)},${getY(d.workshopConsumed)}`);
  const workshopPath = `M ${workshopPoints.join(' L ')}`;

  const soldPoints = WEEKLY_CHART_DATA.map((d, i) => `${getX(i)},${getY(d.soldCounter)}`);
  const soldPath = `M ${soldPoints.join(' L ')}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Stock Movement & Consumption</h3>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
              Live Flow
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Consignments Received vs Over-The-Counter Sales vs Service Bay Consumptions
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Time range pills */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setTimeRange('7D')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                timeRange === '7D' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setTimeRange('30D')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                timeRange === '30D' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              30 Days
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Tooltip Card for Selected Day */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
        <div>
          <p className="text-[10px] font-mono uppercase text-slate-400">Timeline Slice</p>
          <p className="text-xs font-bold text-slate-900">{activeDay.day} ({activeDay.date})</p>
        </div>
        <div className="border-l border-slate-200 pl-3">
          <p className="text-[10px] font-mono uppercase text-emerald-700 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            Received (GRN)
          </p>
          <p className="text-sm font-extrabold text-slate-900 font-mono">+{activeDay.received} units</p>
        </div>
        <div className="border-l border-slate-200 pl-3">
          <p className="text-[10px] font-mono uppercase text-teal-700 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-teal-500 inline-block"></span>
            Workshop Bays
          </p>
          <p className="text-sm font-extrabold text-slate-900 font-mono">{activeDay.workshopConsumed} units</p>
        </div>
        <div className="border-l border-slate-200 pl-3">
          <p className="text-[10px] font-mono uppercase text-indigo-700 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block"></span>
            Counter OTC
          </p>
          <p className="text-sm font-extrabold text-slate-900 font-mono">{activeDay.soldCounter} units</p>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="mt-4 relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id="receivedGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const y = paddingTop + pct * chartInnerHeight;
            const val = Math.round(maxVal * 1.15 * (1 - pct));
            return (
              <g key={i}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={paddingX - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                  fontFamily="monospace"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area Fill for Stock Received */}
          <path d={receivedArea} fill="url(#receivedGradient)" />

          {/* Trend Lines */}
          <path
            d={receivedPath}
            fill="none"
            stroke="#10B981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={workshopPath}
            fill="none"
            stroke="#0D9488"
            strokeWidth="2"
            strokeDasharray="4 2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={soldPath}
            fill="none"
            stroke="#6366F1"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive vertical hover bars & dots */}
          {WEEKLY_CHART_DATA.map((d, i) => {
            const x = getX(i);
            const isSelected = i === activeDayIndex;

            return (
              <g key={d.day} className="cursor-pointer" onClick={() => setActiveDayIndex(i)}>
                {/* Invisible hover hotspot */}
                <rect
                  x={x - 20}
                  y={paddingTop}
                  width="40"
                  height={chartInnerHeight}
                  fill="transparent"
                  onMouseEnter={() => setActiveDayIndex(i)}
                />

                {/* Vertical indicator line when selected */}
                {isSelected && (
                  <line
                    x1={x}
                    y1={paddingTop}
                    x2={x}
                    y2={height - paddingBottom}
                    stroke="#0F172A"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                )}

                {/* Data Points */}
                <circle
                  cx={x}
                  cy={getY(d.received)}
                  r={isSelected ? 5 : 3.5}
                  fill="#FFFFFF"
                  stroke="#10B981"
                  strokeWidth={isSelected ? 3 : 2}
                />
                <circle
                  cx={x}
                  cy={getY(d.workshopConsumed)}
                  r={isSelected ? 4.5 : 3}
                  fill="#FFFFFF"
                  stroke="#0D9488"
                  strokeWidth="2"
                />
                <circle
                  cx={x}
                  cy={getY(d.soldCounter)}
                  r={isSelected ? 4.5 : 3}
                  fill="#FFFFFF"
                  stroke="#6366F1"
                  strokeWidth="2"
                />

                {/* X-axis label */}
                <text
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isSelected ? 'bold' : 'normal'}
                  fill={isSelected ? '#0F172A' : '#64748B'}
                >
                  {d.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Chart Footer & Legend */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-emerald-500 rounded-full inline-block"></span>
            <span className="text-slate-600 font-medium">Stock Received</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-teal-600 rounded-full inline-block border-b border-dashed border-teal-600"></span>
            <span className="text-slate-600 font-medium">Workshop Used</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-indigo-500 rounded-full inline-block"></span>
            <span className="text-slate-600 font-medium">Counter OTC Sales</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 font-mono">
          Click any day point to inspect
        </div>
      </div>
    </div>
  );
}

