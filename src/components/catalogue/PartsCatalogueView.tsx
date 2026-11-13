'use client';

import React, { useState, useMemo } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { BIKE_BRANDS, BIKE_MODELS, PART_CATEGORIES, BRAND_THEMES } from '../../data/mockData';
import { BikeBrand, PartCategory, SparePart } from '../../types';
import { Icons } from '../ui/Icons';
import { PartFormModal } from './PartFormModal';
import { DeletePartConfirmModal } from './DeletePartConfirmModal';

export function PartsCatalogueView() {
  const {
    parts,
    selectedBrand,
    setSelectedBrand,
    selectedModel,
    setSelectedModel,
    selectedCategory,
    setSelectedCategory,
    resetDrilldown,
    setIsStockInModalOpen,
    setIsStockOutModalOpen,
    setPreselectedPartForModal,
    reorderLowStockItem,
    searchQuery,
    setSearchQuery
  } = useInventory();

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [partToEdit, setPartToEdit] = useState<SparePart | null>(null);
  const [partToDelete, setPartToDelete] = useState<SparePart | null>(null);
  const [inspectingPart, setInspectingPart] = useState<SparePart | null>(null);

  // View & Filter states
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [filterStatus, setFilterStatus] = useState<'all' | 'healthy' | 'low-stock' | 'out-of-stock'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'stock-asc' | 'stock-desc' | 'price-asc' | 'price-desc' | 'sku'>('name');

  // Active brand catalogue (defaults to 'Hero' if selectedBrand is null, or allows 'ALL')
  const currentBrand = selectedBrand;

  // Models for current brand
  const brandModels = useMemo(() => {
    if (!currentBrand) return [];
    return BIKE_MODELS.filter((m) => m.brand === currentBrand);
  }, [currentBrand]);

  // Filter and sort parts based on Brand -> Bike Model -> Category -> Search & Filter Status
  const filteredParts = useMemo(() => {
    let result = parts.filter((part) => {
      // Brand filter
      if (currentBrand && part.brand !== currentBrand) return false;

      // Model filter
      if (selectedModel) {
        const matchesModel = part.compatibleModels.some(
          (m) =>
            m.toLowerCase().includes(selectedModel.toLowerCase()) ||
            selectedModel.toLowerCase().includes(m.toLowerCase())
        );
        if (!matchesModel) return false;
      }

      // Category filter (10 categories)
      if (selectedCategory && part.category !== selectedCategory) return false;

      // Stock status filter
      if (filterStatus === 'low-stock' && (part.stock > part.minThreshold || part.stock === 0)) return false;
      if (filterStatus === 'out-of-stock' && part.stock > 0) return false;
      if (filterStatus === 'healthy' && part.stock <= part.minThreshold) return false;

      // Search query filter (matches SKU, name, OEM, model, category, location)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesSku = part.sku.toLowerCase().includes(q);
        const matchesName = part.name.toLowerCase().includes(q);
        const matchesOem = part.oemNumber?.toLowerCase().includes(q);
        const matchesCat = part.category.toLowerCase().includes(q);
        const matchesModel = part.compatibleModels.some((m) => m.toLowerCase().includes(q));
        const matchesLocation = `${part.location?.rack} ${part.location?.shelf} ${part.location?.bin}`.toLowerCase().includes(q);

        if (!matchesSku && !matchesName && !matchesOem && !matchesCat && !matchesModel && !matchesLocation) {
          return false;
        }
      }

      return true;
    });

    // Sorting
    return result.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'sku') return a.sku.localeCompare(b.sku);
      if (sortBy === 'stock-asc') return a.stock - b.stock;
      if (sortBy === 'stock-desc') return b.stock - a.stock;
      if (sortBy === 'price-asc') return a.unitPrice - b.unitPrice;
      if (sortBy === 'price-desc') return b.unitPrice - a.unitPrice;
      return 0;
    });
  }, [parts, currentBrand, selectedModel, selectedCategory, filterStatus, searchQuery, sortBy]);

  // Handlers
  const handleOpenCreateModal = () => {
    setPartToEdit(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (part: SparePart) => {
    setPartToEdit(part);
    setIsFormModalOpen(true);
  };

  const handleOpenDeleteModal = (part: SparePart) => {
    setPartToDelete(part);
  };

  const handleStockIn = (part: SparePart) => {
    setPreselectedPartForModal(part);
    setIsStockInModalOpen(true);
  };

  const handleStockOut = (part: SparePart) => {
    setPreselectedPartForModal(part);
    setIsStockOutModalOpen(true);
  };

  const brandTheme = currentBrand ? BRAND_THEMES[currentBrand] : null;

  return (
    <div className="space-y-6">
      {/* 1. SEPARATE BRAND CATALOGUES HEADER & TABS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                MULTI-BRAND SPARES ERP
              </span>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Motorcycle Parts Catalogue</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                DEMO DATA
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Select an OEM brand to access its exclusive motorcycle models and 10 component categories
            </p>
          </div>

          {/* Action: Create Part Button */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <button
              onClick={handleOpenCreateModal}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm hover:shadow"
            >
              <Icons.Plus size={16} />
              <span>+ Add New Spare Part</span>
            </button>
          </div>
        </div>

        {/* 5 SEPARATE BRAND CATALOGUE TABS */}
        <div className="pt-2 border-t border-slate-100">
          <div className="text-[11px] font-mono uppercase font-bold text-slate-400 mb-2">
            Select Brand Catalogue:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {/* All Brands Tab */}
            <button
              onClick={() => {
                setSelectedBrand(null);
                setSelectedModel(null);
                setSelectedCategory(null);
              }}
              className={`p-3 rounded-xl border text-left transition-all ${
                currentBrand === null
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs ring-2 ring-slate-900/10'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">All Brands</span>
                <span className="text-[10px] font-mono opacity-70">{parts.length} SKUs</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Master Inventory</p>
            </button>

            {/* Individual Brand Tabs */}
            {BIKE_BRANDS.map((brand) => {
              const theme = BRAND_THEMES[brand];
              const isSelected = currentBrand === brand;
              const brandPartsCount = parts.filter((p) => p.brand === brand).length;
              const brandAlertsCount = parts.filter((p) => p.brand === brand && p.stock <= p.minThreshold).length;

              return (
                <button
                  key={brand}
                  onClick={() => {
                    setSelectedBrand(brand);
                    setSelectedModel(null);
                    setSelectedCategory(null);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all relative ${
                    isSelected
                      ? `${theme.borderCol} ${theme.bgSoft} shadow-xs ring-2 ring-emerald-500/20`
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.borderCol} ${theme.badgeBg}`}
                    >
                      {brand}
                    </span>
                    {brandAlertsCount > 0 && (
                      <span className="text-[9px] font-mono px-1 rounded bg-amber-500 text-white font-bold" title="Low stock items">
                        {brandAlertsCount}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between">
                    <span className="text-xs font-bold text-slate-900 truncate">{brand}</span>
                    <span className="text-[10px] font-mono text-slate-500">{brandPartsCount}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. BRAND-SPECIFIC HUB & BIKE MODELS SELECTOR */}
      {currentBrand && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          {/* Brand OEM Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
                <Icons.Motorcycle size={22} className="text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{currentBrand} Spares Catalogue</h3>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${brandTheme?.borderCol} ${brandTheme?.badgeBg}`}
                  >
                    OEM Certified
                  </span>
                </div>
                <p className="text-xs text-slate-500">{brandTheme?.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="bg-slate-100 px-2.5 py-1 rounded-lg text-slate-700">
                {brandModels.length} Bike Models
              </span>
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold">
                {filteredParts.length} Matching Spares
              </span>
            </div>
          </div>

          {/* Bike Models Grid for this Brand */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase font-bold text-slate-500 flex items-center gap-1.5">
                <span>Filter by {currentBrand} Model:</span>
              </span>
              {selectedModel && (
                <button
                  onClick={() => setSelectedModel(null)}
                  className="text-xs text-emerald-700 font-semibold hover:underline"
                >
                  Show All {currentBrand} Models
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              <button
                onClick={() => setSelectedModel(null)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  selectedModel === null
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <span className="text-xs font-bold block">All Models</span>
                <span className="text-[10px] font-mono opacity-70">
                  {parts.filter((p) => p.brand === currentBrand).length} Parts
                </span>
              </button>

              {brandModels.map((model) => {
                const isSelected = selectedModel === model.name;
                const modelPartsCount = parts.filter(
                  (p) =>
                    p.brand === currentBrand &&
                    p.compatibleModels.some((m) => m.toLowerCase().includes(model.name.toLowerCase()))
                ).length;

                return (
                  <button
                    key={model.id}
                    onClick={() => setSelectedModel(model.name)}
                    className={`p-2.5 rounded-xl border text-left transition-all group ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <span className="text-xs font-bold block truncate">{model.name}</span>
                    <div className="flex items-center justify-between mt-1 text-[10px] font-mono opacity-80">
                      <span>{model.engineCc}cc</span>
                      <span>{modelPartsCount} SKUs</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. THE 10 CATEGORIES SELECTOR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono uppercase font-bold text-slate-500">
            Component Categories (10 Sectors):
          </span>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-xs text-emerald-700 font-semibold hover:underline"
            >
              Reset Category Filter
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedCategory === null
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Categories ({filteredParts.length})
          </button>

          {PART_CATEGORIES.map((cat) => {
            const count = parts.filter((p) => {
              if (currentBrand && p.brand !== currentBrand) return false;
              if (selectedModel) {
                const match = p.compatibleModels.some((m) => m.toLowerCase().includes(selectedModel.toLowerCase()));
                if (!match) return false;
              }
              return p.category === cat;
            }).length;

            const isSelected = selectedCategory === cat;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isSelected ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. SEARCH, SORT, AND FILTER TOOLBAR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left: Search input */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Icons.Search size={16} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search parts by name, SKU, OEM #, rack bin..."
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all font-medium"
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

        {/* Right: Status filter, Sort & View Mode */}
        <div className="flex flex-wrap items-center gap-2.5 justify-between md:justify-end">
          {/* Status Tabs */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                filterStatus === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterStatus('healthy')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                filterStatus === 'healthy' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              In Stock
            </button>
            <button
              onClick={() => setFilterStatus('low-stock')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                filterStatus === 'low-stock' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              Low Stock
            </button>
            <button
              onClick={() => setFilterStatus('out-of-stock')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                filterStatus === 'out-of-stock' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              Out
            </button>
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="name">Sort: Part Name (A-Z)</option>
            <option value="sku">Sort: SKU Code</option>
            <option value="stock-asc">Stock: Low to High</option>
            <option value="stock-desc">Stock: High to Low</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
              title="Table View"
            >
              <Icons.Layers size={16} />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'cards' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
              title="Card Grid View"
            >
              <Icons.Package size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* 5. SEARCHABLE SPARE PARTS LIST (TABLE OR CARD VIEW) */}
      {filteredParts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Icons.Package size={38} className="mx-auto text-slate-300" />
          <h4 className="text-sm font-bold text-slate-800">No spare parts match your current selection</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try choosing a different motorcycle model, category, or search phrase, or register a new part.
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              onClick={() => {
                resetDrilldown();
                setSearchQuery('');
                setFilterStatus('all');
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold"
            >
              Clear Filters
            </button>
            <button
              onClick={handleOpenCreateModal}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              + Add Part to this Category
            </button>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW WITH CREATE / EDIT / DELETE CONTROLS */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">SKU & Label</th>
                  <th className="py-3 px-4 font-semibold">Part Name & Category</th>
                  <th className="py-3 px-4 font-semibold">Brand & Fitment Model</th>
                  <th className="py-3 px-4 font-semibold">Location</th>
                  <th className="py-3 px-4 font-semibold text-center">Quantity (Stock)</th>
                  <th className="py-3 px-4 font-semibold">Purchase / MRP</th>
                  <th className="py-3 px-4 font-semibold text-center">Min Level</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions (Edit / Delete)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredParts.map((part) => {
                  const isLow = part.stock <= part.minThreshold && part.stock > 0;
                  const isOut = part.stock === 0;
                  const theme = BRAND_THEMES[part.brand];
                  const marginPct = part.unitPrice > 0 ? Math.round(((part.unitPrice - part.costPrice) / part.unitPrice) * 100) : 0;

                  return (
                    <tr
                      key={part.id}
                      className="hover:bg-slate-50/90 transition-colors group"
                    >
                      {/* SKU & Demo Data Label */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-bold text-slate-900 group-hover:text-emerald-700">
                            {part.sku}
                          </span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                              DEMO DATA
                            </span>
                            {part.oemNumber && (
                              <span className="text-[10px] font-mono text-slate-400">
                                {part.oemNumber}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Name & Category */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col max-w-xs">
                          <span className="font-bold text-slate-900 line-clamp-1">
                            {part.name}
                          </span>
                          <span className="text-[10px] text-emerald-800 font-semibold mt-0.5">
                            {part.category}
                          </span>
                        </div>
                      </td>

                      {/* Brand & Compatible Models */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col max-w-[170px]">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full w-max border ${theme.borderCol} ${theme.badgeBg}`}
                          >
                            {part.brand}
                          </span>
                          <span className="text-xs font-semibold text-slate-700 mt-1 truncate">
                            {part.compatibleModels[0]}
                          </span>
                          {part.compatibleModels.length > 1 && (
                            <span className="text-[10px] text-slate-400">
                              +{part.compatibleModels.length - 1} other models
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Bin Location */}
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                        <div className="flex items-center gap-1">
                          <Icons.MapPin size={12} className="text-slate-400" />
                          <span>{part.location?.rack || 'RACK-A1'}</span>
                          <span className="text-slate-300">/</span>
                          <span>{part.location?.bin || 'BIN-01'}</span>
                        </div>
                      </td>

                      {/* Quantity / Stock Level */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span
                            className={`font-mono font-extrabold text-sm ${
                              isOut
                                ? 'text-red-700'
                                : isLow
                                ? 'text-amber-600'
                                : 'text-slate-900'
                            }`}
                          >
                            {part.stock} {part.unitOfMeasure}
                          </span>
                          <span
                            className={`text-[9px] font-bold font-mono px-1.5 py-0.2 rounded mt-0.5 ${
                              isOut
                                ? 'bg-red-100 text-red-800'
                                : isLow
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {isOut ? 'OUT OF STOCK' : isLow ? 'LOW STOCK' : 'HEALTHY'}
                          </span>
                        </div>
                      </td>

                      {/* Purchase Price vs Selling Price */}
                      <td className="py-3.5 px-4 font-mono">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">
                            ₹{part.unitPrice.toLocaleString('en-IN')} <span className="text-[10px] text-slate-400 font-normal">MRP</span>
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Cost: ₹{part.costPrice.toLocaleString('en-IN')} ({marginPct}%)
                          </span>
                        </div>
                      </td>

                      {/* Minimum Stock Level */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-600">
                        {part.minThreshold}
                      </td>

                      {/* Actions: Edit, Delete, Stock In, Stock Out */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Quick Edit */}
                          <button
                            onClick={() => handleOpenEditModal(part)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                            title="Edit Spare Part"
                          >
                            <Icons.Edit size={14} />
                          </button>

                          {/* Quick Delete */}
                          <button
                            onClick={() => handleOpenDeleteModal(part)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                            title="Delete Spare Part"
                          >
                            <Icons.Trash size={14} />
                          </button>

                          {/* Quick Stock In */}
                          <button
                            onClick={() => handleStockIn(part)}
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-colors"
                            title="Receive Stock (GRN)"
                          >
                            <Icons.StockIn size={14} />
                          </button>

                          {/* Quick Stock Out */}
                          <button
                            onClick={() => handleStockOut(part)}
                            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors"
                            title="Dispense (OTC)"
                          >
                            <Icons.StockOut size={14} />
                          </button>

                          {/* View details */}
                          <button
                            onClick={() => setInspectingPart(part)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                            title="Inspect Details"
                          >
                            <Icons.Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CARD GRID VIEW WITH EDIT / DELETE CONTROLS */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredParts.map((part) => {
            const isLow = part.stock <= part.minThreshold && part.stock > 0;
            const isOut = part.stock === 0;
            const theme = BRAND_THEMES[part.brand];

            return (
              <div
                key={part.id}
                className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-500/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Card Top: Brand, Demo Label, Status */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.borderCol} ${theme.badgeBg}`}
                      >
                        {part.brand}
                      </span>
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                        DEMO DATA
                      </span>
                    </div>

                    <span
                      className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-md ${
                        isOut
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : isLow
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {isOut ? 'OUT OF STOCK' : isLow ? 'LOW STOCK' : 'IN STOCK'}
                    </span>
                  </div>

                  {/* SKU & Name */}
                  <div className="mt-2.5">
                    <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      {part.sku}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1 line-clamp-1">{part.name}</h4>
                    <span className="text-xs text-emerald-800 font-semibold">{part.category}</span>
                  </div>

                  {/* Compatibility */}
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                    Fits {part.compatibleModels.join(', ')}. {part.description}
                  </p>

                  {/* Commercials & Quantities Grid */}
                  <div className="mt-3 grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center font-mono">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase block">Available</span>
                      <span className="text-xs font-bold text-slate-900">{part.stock}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase block">Min Alert</span>
                      <span className="text-xs font-bold text-amber-700">{part.minThreshold}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase block">Selling MRP</span>
                      <span className="text-xs font-bold text-slate-900">₹{part.unitPrice}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditModal(part)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="Edit Part"
                    >
                      <Icons.Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleOpenDeleteModal(part)}
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                      title="Delete Part"
                    >
                      <Icons.Trash size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleStockIn(part)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      + In
                    </button>
                    <button
                      onClick={() => handleStockOut(part)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                    >
                      - Out
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE & EDIT SPARE PART MODAL */}
      <PartFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        partToEdit={partToEdit}
        defaultBrand={currentBrand || 'Hero'}
        defaultModel={selectedModel || undefined}
        defaultCategory={selectedCategory || undefined}
      />

      {/* DELETE CONFIRMATION MODAL */}
      <DeletePartConfirmModal
        isOpen={Boolean(partToDelete)}
        onClose={() => setPartToDelete(null)}
        part={partToDelete}
      />

      {/* INSPECT PART DETAILS MODAL */}
      {inspectingPart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-mono">
                    {inspectingPart.brand}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-800 bg-slate-200 px-2 py-0.5 rounded">
                    {inspectingPart.sku}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                    DEMO DATA
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{inspectingPart.name}</h3>
                <p className="text-xs text-slate-500 font-semibold">{inspectingPart.category} • OEM #{inspectingPart.oemNumber}</p>
              </div>

              <button
                onClick={() => setInspectingPart(null)}
                className="p-1.5 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-700"
              >
                <Icons.X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
                  Description
                </h4>
                <p className="text-slate-600 mt-1 leading-relaxed">{inspectingPart.description}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Quantity in Stock</span>
                  <p className="text-base font-extrabold text-slate-900 font-mono mt-0.5">
                    {inspectingPart.stock} {inspectingPart.unitOfMeasure}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Min Stock Level</span>
                  <p className="text-base font-extrabold text-amber-600 font-mono mt-0.5">
                    {inspectingPart.minThreshold} Units
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Rack / Shelf / Bin</span>
                  <p className="text-base font-bold text-slate-900 font-mono mt-0.5">
                    {inspectingPart.location?.rack} / {inspectingPart.location?.bin}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Selling MRP</span>
                  <p className="text-base font-extrabold text-slate-900 font-mono mt-0.5">
                    ₹{inspectingPart.unitPrice}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Purchase Cost</span>
                  <p className="text-base font-bold text-slate-600 font-mono mt-0.5">
                    ₹{inspectingPart.costPrice}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">Margin Spread</span>
                  <p className="text-base font-bold text-emerald-700 mt-0.5 font-mono">
                    ₹{inspectingPart.unitPrice - inspectingPart.costPrice}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] font-mono">
                  Compatible Motorcycle Models
                </h4>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {inspectingPart.compatibleModels.map((model) => (
                    <span
                      key={model}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                    >
                      {model}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setInspectingPart(null);
                    handleOpenEditModal(inspectingPart);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Icons.Edit size={14} />
                  <span>Edit Part</span>
                </button>
                <button
                  onClick={() => {
                    setInspectingPart(null);
                    handleOpenDeleteModal(inspectingPart);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Icons.Trash size={14} />
                  <span>Delete Part</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleStockIn(inspectingPart);
                    setInspectingPart(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  + Stock In
                </button>
                <button
                  onClick={() => {
                    handleStockOut(inspectingPart);
                    setInspectingPart(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                >
                  - Stock Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
