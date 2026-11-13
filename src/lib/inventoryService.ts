import { SparePart, CreatePartInput, UpdatePartInput, BikeBrand, PartCategory } from '../types';

/**
 * Database schema representation matching Supabase PostgreSQL tables.
 * When integrating Supabase, the Supabase JavaScript client will map
 * directly to these snake_case column names.
 */
export interface SupabasePartRow {
  id: string;
  sku: string;
  oem_number: string | null;
  name: string;
  brand: BikeBrand;
  compatible_models: string[];
  category: PartCategory;
  description: string | null;
  stock: number;
  min_threshold: number;
  max_capacity: number;
  unit_price: number;
  cost_price: number;
  location_rack: string;
  location_shelf: string;
  location_bin: string;
  supplier_name: string | null;
  status: 'healthy' | 'low-stock' | 'out-of-stock';
  is_oem_genuine: boolean;
  unit_of_measure: string;
  is_demo_data: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Mapper: Supabase Row -> Domain Model (SparePart)
 */
export function mapRowToSparePart(row: SupabasePartRow): SparePart {
  return {
    id: row.id,
    sku: row.sku,
    oemNumber: row.oem_number || row.sku,
    name: row.name,
    brand: row.brand,
    compatibleModels: row.compatible_models,
    category: row.category,
    description: row.description || '',
    stock: row.stock,
    minThreshold: row.min_threshold,
    maxCapacity: row.max_capacity,
    unitPrice: Number(row.unit_price),
    costPrice: Number(row.cost_price),
    location: {
      rack: row.location_rack,
      shelf: row.location_shelf,
      bin: row.location_bin
    },
    supplierId: 'sup-oem',
    supplierName: row.supplier_name || `${row.brand} OEM Distribution`,
    status: row.status,
    isOemGenuine: row.is_oem_genuine,
    unitOfMeasure: (row.unit_of_measure as any) || 'Units',
    lastRestocked: 'Recently',
    lastDispensed: 'Never',
    isDemoData: row.is_demo_data,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

/**
 * Mapper: CreatePartInput -> Supabase Insert Payload
 */
export function mapInputToSupabaseInsert(input: CreatePartInput): Omit<SupabasePartRow, 'id' | 'created_at' | 'updated_at'> {
  const stock = Number(input.stock) || 0;
  const minThreshold = Number(input.minThreshold) || 5;
  const status = stock === 0 ? 'out-of-stock' : stock <= minThreshold ? 'low-stock' : 'healthy';

  return {
    sku: input.sku.trim().toUpperCase(),
    oem_number: input.oemNumber?.trim() || input.sku.trim().toUpperCase(),
    name: input.name.trim(),
    brand: input.brand,
    compatible_models: input.compatibleModels,
    category: input.category,
    description: input.description?.trim() || null,
    stock,
    min_threshold: minThreshold,
    max_capacity: input.maxCapacity || Math.max(stock * 2, 50),
    unit_price: Number(input.unitPrice) || 0,
    cost_price: Number(input.costPrice) || 0,
    location_rack: input.location?.rack || 'RACK-A1',
    location_shelf: input.location?.shelf || 'SH-01',
    location_bin: input.location?.bin || 'BIN-01',
    supplier_name: input.supplierName || `${input.brand} OEM Distribution`,
    status,
    is_oem_genuine: true,
    unit_of_measure: input.unitOfMeasure || 'Units',
    is_demo_data: input.isDemoData !== undefined ? input.isDemoData : true
  };
}

