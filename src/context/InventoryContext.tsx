'use client';

import React, { createContext, useContext, useState, useMemo } from 'react';
import { 
  BikeBrand, 
  SparePart, 
  InventoryTransaction, 
  WorkshopBay, 
  NavItemKey, 
  PartCategory,
  CreatePartInput,
  UpdatePartInput
} from '../types';
import { 
  INITIAL_SPARE_PARTS, 
  INITIAL_TRANSACTIONS, 
  WORKSHOP_BAYS, 
  SUPPLIERS 
} from '../data/mockData';

interface ToastInfo {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface InventoryContextType {
  activeNav: NavItemKey;
  setActiveNav: (nav: NavItemKey) => void;
  parts: SparePart[];
  transactions: InventoryTransaction[];
  workshopBays: WorkshopBay[];
  selectedBrandFilter: BikeBrand | 'ALL';
  setSelectedBrandFilter: (brand: BikeBrand | 'ALL') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Catalogue brand & drill-down navigation state
  activeCatalogueBrand: BikeBrand | 'ALL';
  setActiveCatalogueBrand: (b: BikeBrand | 'ALL') => void;
  selectedBrand: BikeBrand | null;
  setSelectedBrand: (b: BikeBrand | null) => void;
  selectedModel: string | null;
  setSelectedModel: (m: string | null) => void;
  selectedCategory: PartCategory | null;
  setSelectedCategory: (c: PartCategory | null) => void;
  resetDrilldown: () => void;

  // CRUD Operations on Parts
  createPart: (input: CreatePartInput) => { success: boolean; error?: string; part?: SparePart };
  updatePart: (id: string, input: UpdatePartInput) => { success: boolean; error?: string; part?: SparePart };
  deletePart: (id: string) => { success: boolean; error?: string };
  checkSkuUnique: (sku: string, excludePartId?: string) => boolean;
  
  // Inventory actions
  performStockIn: (partId: string, quantity: number, unitCost: number, supplierName: string, refNo: string, notes?: string) => void;
  performStockOut: (partId: string, quantity: number, customerName: string, vehicleNo: string, refNo: string, notes?: string) => boolean;
  issuePartToBay: (bayId: string, partId: string, quantity: number) => boolean;
  reorderLowStockItem: (partId: string) => void;
  resetToDemoDefaults: () => void;
  
  // Active modals
  isStockInModalOpen: boolean;
  setIsStockInModalOpen: (open: boolean) => void;
  isStockOutModalOpen: boolean;
  setIsStockOutModalOpen: (open: boolean) => void;
  preselectedPartForModal: SparePart | null;
  setPreselectedPartForModal: (part: SparePart | null) => void;

  // Notification Toasts
  toasts: ToastInfo[];
  dismissToast: (id: string) => void;
  addToast: (toast: Omit<ToastInfo, 'id'>) => void;

  // Computed KPIs
  stats: {
    totalSpareParts: number;
    totalAvailableUnits: number;
    totalInventoryValue: number;
    lowStockCount: number;
    todayReceivedUnits: number;
    todayReceivedValue: number;
    todaySoldUnits: number;
    todaySoldValue: number;
    todayWorkshopUnits: number;
    todayWorkshopValue: number;
  };
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [activeNav, setActiveNav] = useState<NavItemKey>('dashboard');
  const [parts, setParts] = useState<SparePart[]>(INITIAL_SPARE_PARTS);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>(INITIAL_TRANSACTIONS);
  const [workshopBays, setWorkshopBays] = useState<WorkshopBay[]>(WORKSHOP_BAYS);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<BikeBrand | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Catalogue dedicated brand & drilldown
  const [activeCatalogueBrand, setActiveCatalogueBrand] = useState<BikeBrand | 'ALL'>('ALL');
  const [selectedBrand, setSelectedBrand] = useState<BikeBrand | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<PartCategory | null>(null);

  // Modals
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
  const [isStockOutModalOpen, setIsStockOutModalOpen] = useState(false);
  const [preselectedPartForModal, setPreselectedPartForModal] = useState<SparePart | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const addToast = (toast: Omit<ToastInfo, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const resetDrilldown = () => {
    setSelectedBrand(null);
    setSelectedModel(null);
    setSelectedCategory(null);
    setActiveCatalogueBrand('ALL');
  };

  const resetToDemoDefaults = () => {
    setParts(INITIAL_SPARE_PARTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setWorkshopBays(WORKSHOP_BAYS);
    resetDrilldown();
    addToast({
      type: 'info',
      title: 'Demo Data Reset',
      message: 'All inventory stock levels, job cards, and logs have been restored to initial demo states.'
    });
  };

  // Helper to check SKU uniqueness
  const checkSkuUnique = (sku: string, excludePartId?: string): boolean => {
    const cleanSku = sku.trim().toLowerCase();
    if (!cleanSku) return false;
    const exists = parts.some(
      (p) => p.sku.trim().toLowerCase() === cleanSku && (!excludePartId || p.id !== excludePartId)
    );
    return !exists;
  };

  // CREATE PART
  const createPart = (input: CreatePartInput): { success: boolean; error?: string; part?: SparePart } => {
    const cleanSku = input.sku.trim().toUpperCase();

    if (!cleanSku) {
      return { success: false, error: 'SKU is required and cannot be empty.' };
    }

    if (!input.name.trim()) {
      return { success: false, error: 'Part name is required.' };
    }

    // Check SKU uniqueness
    if (!checkSkuUnique(cleanSku)) {
      const existing = parts.find((p) => p.sku.trim().toLowerCase() === cleanSku.toLowerCase());
      const msg = `SKU "${cleanSku}" is already in use by "${existing?.name || 'another item'}". Every spare part must have a unique SKU.`;
      addToast({
        type: 'error',
        title: 'Duplicate SKU Detected',
        message: msg
      });
      return { success: false, error: msg };
    }

    // Compute status
    const stock = Number(input.stock) || 0;
    const minThreshold = Number(input.minThreshold) || 5;
    const status: SparePart['status'] = stock === 0 ? 'out-of-stock' : stock <= minThreshold ? 'low-stock' : 'healthy';

    const newPart: SparePart = {
      id: `part-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sku: cleanSku,
      oemNumber: input.oemNumber?.trim() || cleanSku,
      name: input.name.trim(),
      brand: input.brand,
      compatibleModels: input.compatibleModels.length > 0 ? input.compatibleModels : ['Universal'],
      category: input.category,
      description: input.description?.trim() || `${input.brand} genuine replacement component.`,
      stock,
      minThreshold,
      maxCapacity: input.maxCapacity || Math.max(stock * 2, 50),
      unitPrice: Number(input.unitPrice) || 0,
      costPrice: Number(input.costPrice) || 0,
      location: input.location || {
        rack: 'RACK-GEN',
        shelf: 'SH-01',
        bin: 'BIN-01'
      },
      supplierId: 'sup-user-created',
      supplierName: input.supplierName || `${input.brand} OEM Authorized Distribution`,
      status,
      isOemGenuine: true,
      unitOfMeasure: input.unitOfMeasure || 'Units',
      lastRestocked: 'Today (New Entry)',
      lastDispensed: 'Never',
      isDemoData: input.isDemoData !== undefined ? input.isDemoData : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setParts((prev) => [newPart, ...prev]);

    addToast({
      type: 'success',
      title: 'Spare Part Created',
      message: `Successfully added ${newPart.name} (${newPart.sku}) under ${newPart.brand} catalogue.`
    });

    return { success: true, part: newPart };
  };

  // UPDATE PART
  const updatePart = (id: string, input: UpdatePartInput): { success: boolean; error?: string; part?: SparePart } => {
    const existing = parts.find((p) => p.id === id);
    if (!existing) {
      return { success: false, error: 'Target spare part was not found.' };
    }

    // If SKU changed, check uniqueness against other parts
    if (input.sku) {
      const cleanSku = input.sku.trim().toUpperCase();
      if (!checkSkuUnique(cleanSku, id)) {
        const conflict = parts.find(
          (p) => p.id !== id && p.sku.trim().toLowerCase() === cleanSku.toLowerCase()
        );
        const msg = `SKU "${cleanSku}" already exists for "${conflict?.name}". Cannot save duplicate SKU.`;
        addToast({
          type: 'error',
          title: 'SKU Conflict',
          message: msg
        });
        return { success: false, error: msg };
      }
    }

    const updatedStock = input.stock !== undefined ? Number(input.stock) : existing.stock;
    const updatedMin = input.minThreshold !== undefined ? Number(input.minThreshold) : existing.minThreshold;
    const status: SparePart['status'] = updatedStock === 0 ? 'out-of-stock' : updatedStock <= updatedMin ? 'low-stock' : 'healthy';

    let updatedPart: SparePart = { ...existing };

    setParts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;

        updatedPart = {
          ...p,
          sku: input.sku ? input.sku.trim().toUpperCase() : p.sku,
          name: input.name ? input.name.trim() : p.name,
          brand: input.brand || p.brand,
          compatibleModels: input.compatibleModels || p.compatibleModels,
          category: input.category || p.category,
          stock: updatedStock,
          minThreshold: updatedMin,
          maxCapacity: input.maxCapacity !== undefined ? Number(input.maxCapacity) : p.maxCapacity,
          unitPrice: input.unitPrice !== undefined ? Number(input.unitPrice) : p.unitPrice,
          costPrice: input.costPrice !== undefined ? Number(input.costPrice) : p.costPrice,
          oemNumber: input.oemNumber !== undefined ? input.oemNumber.trim() : p.oemNumber,
          description: input.description !== undefined ? input.description.trim() : p.description,
          location: input.location || p.location,
          supplierName: input.supplierName || p.supplierName,
          unitOfMeasure: input.unitOfMeasure || p.unitOfMeasure,
          status,
          updatedAt: new Date().toISOString()
        };

        return updatedPart;
      })
    );

    addToast({
      type: 'success',
      title: 'Part Updated',
      message: `Updated ${updatedPart.name} (${updatedPart.sku}). Inventory numbers refreshed.`
    });

    return { success: true, part: updatedPart };
  };

  // DELETE PART
  const deletePart = (id: string): { success: boolean; error?: string } => {
    const existing = parts.find((p) => p.id === id);
    if (!existing) {
      return { success: false, error: 'Part does not exist.' };
    }

    setParts((prev) => prev.filter((p) => p.id !== id));

    addToast({
      type: 'info',
      title: 'Part Deleted',
      message: `Removed ${existing.name} (${existing.sku}) from ${existing.brand} catalogue.`
    });

    return { success: true };
  };

  // Perform Stock In (GRN)
  const performStockIn = (
    partId: string, 
    quantity: number, 
    unitCost: number, 
    supplierName: string, 
    refNo: string, 
    notes?: string
  ) => {
    const targetPart = parts.find((p) => p.id === partId);
    if (!targetPart) return;

    const newStock = targetPart.stock + quantity;
    const newStatus: SparePart['status'] = newStock <= targetPart.minThreshold ? 'low-stock' : 'healthy';

    setParts((prev) =>
      prev.map((p) =>
        p.id === partId
          ? {
              ...p,
              stock: newStock,
              status: newStatus,
              costPrice: unitCost,
              lastRestocked: 'Today (Just now)',
              updatedAt: new Date().toISOString()
            }
          : p
      )
    );

    const newTx: InventoryTransaction = {
      id: `tx-${Date.now()}`,
      timestamp: 'Today, Just now',
      type: 'STOCK_IN',
      partId: targetPart.id,
      partSku: targetPart.sku,
      partName: targetPart.name,
      brand: targetPart.brand,
      model: targetPart.compatibleModels[0] || 'Universal',
      quantity,
      unitPrice: unitCost,
      totalAmount: quantity * unitCost,
      referenceNumber: refNo || `GRN-${Math.floor(1000 + Math.random() * 9000)}`,
      operatorName: 'Kavita Nair (Storekeeper)',
      status: 'COMPLETED',
      notes: notes || `Goods received from ${supplierName}`
    };

    setTransactions((prev) => [newTx, ...prev]);

    addToast({
      type: 'success',
      title: 'Stock In Confirmed',
      message: `Added +${quantity} units of ${targetPart.name} (${targetPart.sku}). New balance: ${newStock}.`
    });
  };

  // Perform Stock Out (Counter sales)
  const performStockOut = (
    partId: string, 
    quantity: number, 
    customerName: string, 
    vehicleNo: string, 
    refNo: string, 
    notes?: string
  ): boolean => {
    const targetPart = parts.find((p) => p.id === partId);
    if (!targetPart) return false;

    if (targetPart.stock < quantity) {
      addToast({
        type: 'error',
        title: 'Insufficient Inventory',
        message: `Cannot dispense ${quantity} units. Only ${targetPart.stock} available in ${targetPart.location.rack}.`
      });
      return false;
    }

    const newStock = targetPart.stock - quantity;
    const newStatus: SparePart['status'] = newStock === 0 ? 'out-of-stock' : newStock <= targetPart.minThreshold ? 'low-stock' : 'healthy';

    setParts((prev) =>
      prev.map((p) =>
        p.id === partId
          ? {
              ...p,
              stock: newStock,
              status: newStatus,
              lastDispensed: 'Today (Just now)',
              updatedAt: new Date().toISOString()
            }
          : p
      )
    );

    const newTx: InventoryTransaction = {
      id: `tx-${Date.now()}`,
      timestamp: 'Today, Just now',
      type: 'STOCK_OUT',
      partId: targetPart.id,
      partSku: targetPart.sku,
      partName: targetPart.name,
      brand: targetPart.brand,
      model: targetPart.compatibleModels[0] || 'Universal',
      quantity,
      unitPrice: targetPart.unitPrice,
      totalAmount: quantity * targetPart.unitPrice,
      referenceNumber: refNo || `INV-${Math.floor(4000 + Math.random() * 9000)}`,
      operatorName: 'Sunil Joshi (OTC Desk)',
      status: 'COMPLETED',
      notes: notes || `Counter Sale to ${customerName} (${vehicleNo || 'Cash Walk-in'})`
    };

    setTransactions((prev) => [newTx, ...prev]);

    addToast({
      type: 'success',
      title: 'Stock Out Dispensed',
      message: `Sold ${quantity}x ${targetPart.name} for ₹${(quantity * targetPart.unitPrice).toLocaleString('en-IN')}. Remaining: ${newStock}.`
    });

    return true;
  };

  // Issue Part to Workshop Bay
  const issuePartToBay = (bayId: string, partId: string, quantity: number): boolean => {
    const targetPart = parts.find((p) => p.id === partId);
    if (!targetPart) return false;

    if (targetPart.stock < quantity) {
      addToast({
        type: 'error',
        title: 'Stock Shortage in Stores',
        message: `Bay requires ${quantity} units, but only ${targetPart.stock} units of ${targetPart.sku} are on shelf.`
      });
      return false;
    }

    const targetBay = workshopBays.find((b) => b.id === bayId);
    if (!targetBay || !targetBay.currentJobCard) {
      addToast({
        type: 'warning',
        title: 'No Active Job Card',
        message: `Please create an active Job Card for ${targetBay?.name || 'this bay'} before issuing parts.`
      });
      return false;
    }

    // Deduct stock
    const newStock = targetPart.stock - quantity;
    const newStatus: SparePart['status'] = newStock === 0 ? 'out-of-stock' : newStock <= targetPart.minThreshold ? 'low-stock' : 'healthy';

    setParts((prev) =>
      prev.map((p) =>
        p.id === partId
          ? {
              ...p,
              stock: newStock,
              status: newStatus,
              lastDispensed: 'Today (Just now)',
              updatedAt: new Date().toISOString()
            }
          : p
      )
    );

    // Update Bay Job Card
    setWorkshopBays((prevBays) =>
      prevBays.map((bay) => {
        if (bay.id !== bayId || !bay.currentJobCard) return bay;

        const existingPartIndex = bay.currentJobCard.partsConsumed.findIndex((p) => p.partId === partId);
        let updatedParts = [...bay.currentJobCard.partsConsumed];

        if (existingPartIndex >= 0) {
          const current = updatedParts[existingPartIndex];
          const newQty = current.quantity + quantity;
          updatedParts[existingPartIndex] = {
            ...current,
            quantity: newQty,
            total: newQty * current.unitPrice
          };
        } else {
          updatedParts.push({
            partId: targetPart.id,
            sku: targetPart.sku,
            name: targetPart.name,
            quantity,
            unitPrice: targetPart.unitPrice,
            total: quantity * targetPart.unitPrice
          });
        }

        return {
          ...bay,
          currentJobCard: {
            ...bay.currentJobCard,
            partsConsumed: updatedParts
          }
        };
      })
    );

    // Record Transaction
    const newTx: InventoryTransaction = {
      id: `tx-${Date.now()}`,
      timestamp: 'Today, Just now',
      type: 'WORKSHOP_JOB',
      partId: targetPart.id,
      partSku: targetPart.sku,
      partName: targetPart.name,
      brand: targetPart.brand,
      model: targetBay.currentJobCard.model,
      quantity,
      unitPrice: targetPart.unitPrice,
      totalAmount: quantity * targetPart.unitPrice,
      referenceNumber: targetBay.currentJobCard.jobCardNumber,
      operatorName: `${targetBay.currentJobCard.technicianName} (${targetBay.name.split(' ')[0]})`,
      status: 'COMPLETED',
      notes: `Issued to ${targetBay.currentJobCard.jobCardNumber} (${targetBay.currentJobCard.vehicleRegNumber})`
    };

    setTransactions((prev) => [newTx, ...prev]);

    addToast({
      type: 'success',
      title: 'Parts Requisition Completed',
      message: `Issued ${quantity}x ${targetPart.name} to ${targetBay.name}. Added to ${targetBay.currentJobCard.jobCardNumber}.`
    });

    return true;
  };

  // Reorder Low Stock Item
  const reorderLowStockItem = (partId: string) => {
    const part = parts.find((p) => p.id === partId);
    if (!part) return;

    const reorderQty = Math.max(part.minThreshold * 2, 20);
    const supplier = SUPPLIERS.find((s) => s.id === part.supplierId) || SUPPLIERS[0];

    addToast({
      type: 'info',
      title: 'Purchase Order Triggered (DEMO)',
      message: `Drafted PO #${Math.floor(10000 + Math.random() * 90000)} for ${reorderQty} units of ${part.sku} with ${supplier.name}. Lead time: ${supplier.leadTimeDays} days.`
    });
  };

  // Compute live KPIs
  const stats = useMemo(() => {
    const filteredParts = selectedBrandFilter === 'ALL' 
      ? parts 
      : parts.filter((p) => p.brand === selectedBrandFilter);

    const totalSpareParts = filteredParts.length;
    const totalAvailableUnits = filteredParts.reduce((acc, p) => acc + p.stock, 0);
    const totalInventoryValue = filteredParts.reduce((acc, p) => acc + (p.stock * p.unitPrice), 0);
    const lowStockCount = filteredParts.filter((p) => p.stock <= p.minThreshold).length;

    // Filter today's transactions
    const todayTxs = transactions.filter((t) => t.timestamp.startsWith('Today'));
    const brandTodayTxs = selectedBrandFilter === 'ALL'
      ? todayTxs
      : todayTxs.filter((t) => t.brand === selectedBrandFilter);

    const stockInTxs = brandTodayTxs.filter((t) => t.type === 'STOCK_IN');
    const todayReceivedUnits = stockInTxs.reduce((acc, t) => acc + t.quantity, 0);
    const todayReceivedValue = stockInTxs.reduce((acc, t) => acc + t.totalAmount, 0);

    const stockOutTxs = brandTodayTxs.filter((t) => t.type === 'STOCK_OUT');
    const todaySoldUnits = stockOutTxs.reduce((acc, t) => acc + t.quantity, 0);
    const todaySoldValue = stockOutTxs.reduce((acc, t) => acc + t.totalAmount, 0);

    const workshopTxs = brandTodayTxs.filter((t) => t.type === 'WORKSHOP_JOB');
    const todayWorkshopUnits = workshopTxs.reduce((acc, t) => acc + t.quantity, 0);
    const todayWorkshopValue = workshopTxs.reduce((acc, t) => acc + t.totalAmount, 0);

    return {
      totalSpareParts,
      totalAvailableUnits,
      totalInventoryValue,
      lowStockCount,
      todayReceivedUnits,
      todayReceivedValue,
      todaySoldUnits,
      todaySoldValue,
      todayWorkshopUnits,
      todayWorkshopValue
    };
  }, [parts, transactions, selectedBrandFilter]);

  return (
    <InventoryContext.Provider
      value={{
        activeNav,
        setActiveNav,
        parts,
        transactions,
        workshopBays,
        selectedBrandFilter,
        setSelectedBrandFilter,
        searchQuery,
        setSearchQuery,
        activeCatalogueBrand,
        setActiveCatalogueBrand,
        selectedBrand,
        setSelectedBrand,
        selectedModel,
        setSelectedModel,
        selectedCategory,
        setSelectedCategory,
        resetDrilldown,
        createPart,
        updatePart,
        deletePart,
        checkSkuUnique,
        performStockIn,
        performStockOut,
        issuePartToBay,
        reorderLowStockItem,
        resetToDemoDefaults,
        isStockInModalOpen,
        setIsStockInModalOpen,
        isStockOutModalOpen,
        setIsStockOutModalOpen,
        preselectedPartForModal,
        setPreselectedPartForModal,
        toasts,
        dismissToast,
        addToast,
        stats
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
}
