'use client';

import React from 'react';
import { useInventory } from '../../context/InventoryContext';
import { Icons } from '../ui/Icons';

export function KPIGrid() {
  const { stats, setActiveNav, setIsStockInModalOpen, setIsStockOutModalOpen } = useInventory();

  const kpis = [
    {
      id: 'total-parts',
      title: 'Total Spare Parts',
      value: stats.totalSpareParts.toLocaleString('en-IN'),
      unit: 'Unique SKUs',
      subtext: '+12 added this month',
      trend: '+4.2%',
      trendUp: true,
      icon: <Icons.Package size={22} className="text-emerald-600" />,
      accentBg: 'bg-emerald-50',
      borderAccent: 'border-slate-200 hover:border-emerald-300',
      actionLabel: 'Browse Catalogue',
      onAction: () => setActiveNav('catalogue')
    },
    {
      id: 'available-stock',
      title: 'Total Available Stock',
      value: stats.totalAvailableUnits.toLocaleString('en-IN'),
      unit: 'Units on Shelf',
      subtext: `Valued at ₹${(stats.totalInventoryValue / 100000).toFixed(2)} Lakh`,
      trend: '94% capacity',
      trendUp: true,
      icon: <Icons.Layers size={22} className="text-blue-600" />,
      accentBg: 'bg-blue-50',
      borderAccent: 'border-slate-200 hover:border-blue-300',
      actionLabel: 'View Warehouses',
      onAction: () => setActiveNav('catalogue')
    },
    {
      id: 'low-stock',
      title: 'Low Stock Alerts',
      value: stats.lowStockCount.toString(),
      unit: 'Critical SKUs',
      subtext: 'Re-orders pending approval',
      trend: stats.lowStockCount > 5 ? 'Needs Attention' : 'Manageable',
      trendUp: false,
      isAlert: stats.lowStockCount > 0,
      icon: <Icons.AlertTriangle size={22} className="text-amber-600" />,
      accentBg: 'bg-amber-50',
      borderAccent: stats.lowStockCount > 0 ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200',
      actionLabel: 'View Alert Items',
      onAction: () => setActiveNav('catalogue')
    },
    {
      id: 'today-received',
      title: "Today's Stock Received",
      value: `+${stats.todayReceivedUnits}`,
      unit: 'Units GRN',
      subtext: `Consignment value: ₹${stats.todayReceivedValue.toLocaleString('en-IN')}`,
      trend: '2 Shipments',
      trendUp: true,
      icon: <Icons.StockIn size={22} className="text-emerald-600" />,
      accentBg: 'bg-emerald-50',
      borderAccent: 'border-slate-200 hover:border-emerald-300',
      actionLabel: '+ Receive Consignment',
      onAction: () => setIsStockInModalOpen(true)
    },
    {
      id: 'today-sold',
      title: "Today's Stock Sold",
      value: stats.todaySoldUnits.toString(),
      unit: 'Units OTC',
      subtext: `Counter sales: ₹${stats.todaySoldValue.toLocaleString('en-IN')}`,
      trend: '+18% vs avg',
      trendUp: true,
      icon: <Icons.StockOut size={22} className="text-indigo-600" />,
      accentBg: 'bg-indigo-50',
      borderAccent: 'border-slate-200 hover:border-indigo-300',
      actionLabel: '+ Counter Sale',
      onAction: () => setIsStockOutModalOpen(true)
    },
    {
      id: 'today-workshop',
      title: "Today's Workshop Consumption",
      value: stats.todayWorkshopUnits.toString(),
      unit: 'Units in Bays',
      subtext: `Parts issued: ₹${stats.todayWorkshopValue.toLocaleString('en-IN')}`,
      trend: '4 Active Bays',
      trendUp: true,
      icon: <Icons.Workshop size={22} className="text-teal-600" />,
      accentBg: 'bg-teal-50',
      borderAccent: 'border-slate-200 hover:border-teal-300',
      actionLabel: 'Open Bay Manager',
      onAction: () => setActiveNav('workshop')
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.id}
          className={`relative bg-white rounded-2xl border p-5 shadow-xs hover:shadow-md transition-all group ${kpi.borderAccent}`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono">
                {kpi.title}
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-mono">
                  {kpi.value}
                </span>
                <span className="text-xs font-medium text-slate-500">{kpi.unit}</span>
              </div>
            </div>

            <div className={`p-2.5 rounded-xl ${kpi.accentBg} transition-transform group-hover:scale-105`}>
              {kpi.icon}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 truncate max-w-[180px]">{kpi.subtext}</span>

            <button
              onClick={kpi.onAction}
              className="text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1 hover:underline"
            >
              <span>{kpi.actionLabel}</span>
              <Icons.ChevronRight size={12} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

