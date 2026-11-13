'use client';

import React, { useState, useEffect } from 'react';
import { useInventory } from '../../context/InventoryContext';
import { BikeBrand, PartCategory, SparePart, CreatePartInput, UpdatePartInput } from '../../types';
import { BIKE_BRANDS, BIKE_MODELS, PART_CATEGORIES, BRAND_THEMES } from '../../data/mockData';
import { Icons } from '../ui/Icons';

interface PartFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  partToEdit?: SparePart | null;
  defaultBrand?: BikeBrand;
  defaultModel?: string;
  defaultCategory?: PartCategory;
}

export function PartFormModal({
  isOpen,
  onClose,
  partToEdit,
  defaultBrand,
  defaultModel,
  defaultCategory
}: PartFormModalProps) {
  const { createPart, updatePart, checkSkuUnique } = useInventory();

  const isEditing = Boolean(partToEdit);

  // Form State
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [brand, setBrand] = useState<BikeBrand>('Hero');
  const [compatibleModels, setCompatibleModels] = useState<string[]>([]);
  const [category, setCategory] = useState<PartCategory>('Engine');
  const [stock, setStock] = useState<number>(10);
  const [costPrice, setCostPrice] = useState<number>(500);
  const [unitPrice, setUnitPrice] = useState<number>(750);
  const [minThreshold, setMinThreshold] = useState<number>(5);
  const [maxCapacity, setMaxCapacity] = useState<number>(50);
  const [rack, setRack] = useState('RACK-A1');
  const [shelf, setShelf] = useState('SH-01');
  const [bin, setBin] = useState('BIN-01');
  const [oemNumber, setOemNumber] = useState('');
  const [unitOfMeasure, setUnitOfMeasure] = useState<'Units' | 'Sets' | 'Litres' | 'Pairs'>('Units');
  const [description, setDescription] = useState('');
  const [isDemoData, setIsDemoData] = useState(true);

  // Validation State
  const [skuError, setSkuError] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Populate form on open
  useEffect(() => {
    if (partToEdit) {
      setSku(partToEdit.sku);
      setName(partToEdit.name);
      setBrand(partToEdit.brand);
      setCompatibleModels(partToEdit.compatibleModels);
      setCategory(partToEdit.category);
      setStock(partToEdit.stock);
      setCostPrice(partToEdit.costPrice);
      setUnitPrice(partToEdit.unitPrice);
      setMinThreshold(partToEdit.minThreshold);
      setMaxCapacity(partToEdit.maxCapacity || Math.max(partToEdit.stock * 2, 50));
      setRack(partToEdit.location?.rack || 'RACK-A1');
      setShelf(partToEdit.location?.shelf || 'SH-01');
      setBin(partToEdit.location?.bin || 'BIN-01');
      setOemNumber(partToEdit.oemNumber || '');
      setUnitOfMeasure(partToEdit.unitOfMeasure || 'Units');
      setDescription(partToEdit.description || '');
      setIsDemoData(partToEdit.isDemoData !== undefined ? partToEdit.isDemoData : true);
    } else {
      const chosenBrand = defaultBrand || 'Hero';
      setBrand(chosenBrand);
      setCategory(defaultCategory || 'Engine');
      
      const availableModels = BIKE_MODELS.filter((m) => m.brand === chosenBrand).map((m) => m.name);
      if (defaultModel && availableModels.includes(defaultModel)) {
        setCompatibleModels([defaultModel]);
      } else {
        setCompatibleModels(availableModels.slice(0, 2));
      }

      // Generate suggested unique SKU
      const randomCode = Math.floor(100 + Math.random() * 900);
      const prefix = chosenBrand === 'Royal Enfield' ? 'RE' : chosenBrand.substring(0, 3).toUpperCase();
      setSku(`${prefix}-ENG-${randomCode}`);
      setName('');
      setStock(15);
      setCostPrice(450);
      setUnitPrice(680);
      setMinThreshold(5);
      setMaxCapacity(60);
      setRack(`RACK-${prefix[0]}1`);
      setShelf('SH-02');
      setBin(`BIN-${Math.floor(10 + Math.random() * 20)}`);
      setOemNumber('');
      setUnitOfMeasure('Units');
      setDescription('');
      setIsDemoData(true);
    }
    setSkuError(null);
    setGeneralError(null);
  }, [partToEdit, isOpen, defaultBrand, defaultModel, defaultCategory]);

  // When brand changes in creation mode, update available models
  const handleBrandChange = (newBrand: BikeBrand) => {
    setBrand(newBrand);
    const available = BIKE_MODELS.filter((m) => m.brand === newBrand).map((m) => m.name);
    setCompatibleModels(available.slice(0, 2));

    if (!isEditing) {
      const prefix = newBrand === 'Royal Enfield' ? 'RE' : newBrand.substring(0, 3).toUpperCase();
      const randomCode = Math.floor(100 + Math.random() * 900);
      setSku(`${prefix}-PRT-${randomCode}`);
      setRack(`RACK-${prefix[0]}1`);
    }
  };

  // Real-time SKU validation
  const handleSkuChange = (val: string) => {
    const clean = val.toUpperCase();
    setSku(clean);

    if (!clean.trim()) {
      setSkuError('SKU is required.');
      return;
    }

    const isUnique = checkSkuUnique(clean, partToEdit?.id);
    if (!isUnique) {
      setSkuError(`SKU "${clean}" is already in use by another part. SKUs must be strictly unique.`);
    } else {
      setSkuError(null);
    }
  };

  // Toggle model in multiselect
  const toggleModel = (modelName: string) => {
    setCompatibleModels((prev) => {
      if (prev.includes(modelName)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((m) => m !== modelName);
      }
      return [...prev, modelName];
    });
  };

  const availableBrandModels = BIKE_MODELS.filter((m) => m.brand === brand);

  const profitMargin = unitPrice > 0 ? Math.round(((unitPrice - costPrice) / unitPrice) * 100) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    const cleanSku = sku.trim().toUpperCase();
    if (!cleanSku) {
      setSkuError('SKU cannot be empty.');
      return;
    }

    if (!checkSkuUnique(cleanSku, partToEdit?.id)) {
      setSkuError(`SKU "${cleanSku}" already exists. Duplicate SKUs are prevented.`);
      return;
    }

    if (!name.trim()) {
      setGeneralError('Please enter a part name.');
      return;
    }

    if (compatibleModels.length === 0) {
      setGeneralError('Please select at least one compatible motorcycle model.');
      return;
    }

    if (costPrice < 0 || unitPrice < 0 || stock < 0 || minThreshold < 0) {
      setGeneralError('Prices and stock levels must be non-negative values.');
      return;
    }

    if (isEditing && partToEdit) {
      const updateData: UpdatePartInput = {
        sku: cleanSku,
        name: name.trim(),
        brand,
        compatibleModels,
        category,
        stock: Number(stock),
        costPrice: Number(costPrice),
        unitPrice: Number(unitPrice),
        minThreshold: Number(minThreshold),
        maxCapacity: Number(maxCapacity),
        oemNumber: oemNumber.trim() || cleanSku,
        description: description.trim(),
        location: { rack, shelf, bin },
        unitOfMeasure
      };

      const res = updatePart(partToEdit.id, updateData);
      if (res.success) {
        onClose();
      } else {
        setGeneralError(res.error || 'Failed to update part.');
      }
    } else {
      const createData: CreatePartInput = {
        sku: cleanSku,
        name: name.trim(),
        brand,
        compatibleModels,
        category,
        stock: Number(stock),
        costPrice: Number(costPrice),
        unitPrice: Number(unitPrice),
        minThreshold: Number(minThreshold),
        maxCapacity: Number(maxCapacity),
        oemNumber: oemNumber.trim() || cleanSku,
        description: description.trim(),
        location: { rack, shelf, bin },
        unitOfMeasure,
        isDemoData
      };

      const res = createPart(createData);
      if (res.success) {
        onClose();
      } else {
        setGeneralError(res.error || 'Failed to create part.');
      }
    }
  };

  if (!isOpen) return null;

  const currentTheme = BRAND_THEMES[brand];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full my-6 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              {isEditing ? <Icons.Edit size={20} /> : <Icons.Plus size={20} />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  {isEditing ? 'Edit Spare Part' : 'Add New Spare Part to Catalogue'}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                  DEMO DATA
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {isEditing
                  ? `Modifying part specifications for SKU ${partToEdit?.sku}`
                  : 'Register verified OEM or aftermarket replacement component'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <Icons.X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Error Banner */}
          {(generalError || skuError) && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2.5">
              <Icons.AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs">Validation Warning</p>
                <p className="text-xs text-red-700 mt-0.5 leading-relaxed">{skuError || generalError}</p>
              </div>
            </div>
          )}

          {/* Row 1: SKU & OEM Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-700 font-bold font-mono uppercase text-[11px]">
                  Unique SKU Code <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] text-slate-400 font-mono">No duplicates allowed</span>
              </div>
              <input
                type="text"
                value={sku}
                onChange={(e) => handleSkuChange(e.target.value)}
                placeholder="e.g. RE-ENG-J350-01"
                className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border text-slate-900 font-mono font-bold uppercase focus:outline-none focus:ring-2 transition-all ${
                  skuError
                    ? 'border-red-400 focus:ring-red-500 bg-red-50/30'
                    : 'border-slate-200 focus:ring-emerald-500'
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[11px]">
                OEM Factory Part #
              </label>
              <input
                type="text"
                value={oemNumber}
                onChange={(e) => setOemNumber(e.target.value)}
                placeholder="e.g. K3A00018/A or 17210-K0R-V00"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Row 2: Part Name */}
          <div>
            <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[11px]">
              Part Name & Description Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sintered Front Disc Brake Pad Set (Bybre Spec)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              required
            />
          </div>

          {/* Row 3: Brand & Category Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[11px]">
                Motorcycle Brand <span className="text-red-500">*</span>
              </label>
              <select
                value={brand}
                onChange={(e) => handleBrandChange(e.target.value as BikeBrand)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {BIKE_BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b} Genuine Catalogue
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[11px]">
                Spare Part Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PartCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {PART_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Compatible Bike Models */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-700 font-bold font-mono uppercase text-[11px]">
                Compatible {brand} Models <span className="text-red-500">*</span>
              </label>
              <span className="text-[10px] text-slate-400">Select one or multiple fitments</span>
            </div>
            <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-2xl">
              {availableBrandModels.map((m) => {
                const isSelected = compatibleModels.includes(m.name);
                return (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => toggleModel(m.name)}
                    className={`px-3 py-1.5 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span>{m.name}</span>
                    <span className="text-[10px] font-mono opacity-60">({m.engineCc}cc)</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 5: Inventory Quantities & Alert Level */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Current Stock Qty <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Min Stock Alert Level <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={minThreshold}
                onChange={(e) => setMinThreshold(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-amber-700 font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Max Bin Capacity
              </label>
              <input
                type="number"
                min="1"
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Unit of Measure
              </label>
              <select
                value={unitOfMeasure}
                onChange={(e) => setUnitOfMeasure(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Units">Units (Pieces)</option>
                <option value="Sets">Sets</option>
                <option value="Pairs">Pairs</option>
                <option value="Litres">Litres</option>
              </select>
            </div>
          </div>

          {/* Row 6: Commercials (Purchase Price, Selling Price, Margin Preview) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Purchase Price / Cost (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={costPrice}
                onChange={(e) => setCostPrice(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-300 text-slate-900 font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Selling Price / MRP (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={unitPrice}
                onChange={(e) => setUnitPrice(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-300 text-slate-900 font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="flex flex-col justify-center pl-2">
              <span className="text-[10px] text-slate-500 font-mono uppercase">Calculated Margin</span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-lg font-black font-mono text-emerald-800">
                  {profitMargin}%
                </span>
                <span className="text-[11px] font-mono text-slate-600">
                  (+₹{unitPrice - costPrice})
                </span>
              </div>
            </div>
          </div>

          {/* Row 7: Warehouse Location & Notes */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Rack Code
              </label>
              <input
                type="text"
                value={rack}
                onChange={(e) => setRack(e.target.value)}
                placeholder="RACK-A1"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Shelf
              </label>
              <input
                type="text"
                value={shelf}
                onChange={(e) => setShelf(e.target.value)}
                placeholder="SH-02"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
                Bin Identifier
              </label>
              <input
                type="text"
                value={bin}
                onChange={(e) => setBin(e.target.value)}
                placeholder="BIN-14"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1 font-mono uppercase text-[10px]">
              Engineering Specifications & Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Multi-layer steel (MLS) head gasket engineered for high thermal tolerance..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900"
            />
          </div>
        </form>

        {/* Footer Buttons */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${currentTheme.borderCol} ${currentTheme.badgeBg}`}
            >
              {brand} Catalogue
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {isEditing ? 'ID: ' + partToEdit?.id : 'New Part Registration'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={Boolean(skuError)}
              className={`px-5 py-2 rounded-xl text-white font-semibold text-xs transition-all shadow-xs ${
                skuError
                  ? 'bg-slate-300 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isEditing ? 'Save Changes' : 'Create Spare Part'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

