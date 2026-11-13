-- ==============================================================================
-- BikeStock ERP - Supabase PostgreSQL Schema
-- Premium Motorcycle Showroom & Servicing Inventory Management
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM Types
CREATE TYPE bike_brand AS ENUM ('Hero', 'Honda', 'Bajaj', 'TVS', 'Royal Enfield');

CREATE TYPE part_category AS ENUM (
  'Engine',
  'Clutch and Transmission',
  'Brakes',
  'Electrical',
  'Fuel System',
  'Suspension',
  'Wheels and Tyres',
  'Body Parts',
  'Filters and Lubricants',
  'Nuts, Bolts and Hardware'
);

CREATE TYPE part_status AS ENUM ('healthy', 'low-stock', 'out-of-stock');
CREATE TYPE transaction_type AS ENUM ('STOCK_IN', 'STOCK_OUT', 'WORKSHOP_JOB');

-- 3. BRANDS TABLE
CREATE TABLE IF NOT EXISTS public.brands (
  id TEXT PRIMARY KEY,
  name bike_brand NOT NULL UNIQUE,
  accent_color TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BIKE MODELS TABLE
CREATE TABLE IF NOT EXISTS public.bike_models (
  id TEXT PRIMARY KEY,
  brand bike_brand NOT NULL,
  name TEXT NOT NULL,
  engine_cc NUMERIC NOT NULL,
  year_range TEXT NOT NULL,
  popular_category part_category NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. SPARE PARTS TABLE
CREATE TABLE IF NOT EXISTS public.parts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku TEXT NOT NULL UNIQUE, -- Strictly prevents duplicate SKUs
  oem_number TEXT,
  name TEXT NOT NULL,
  brand bike_brand NOT NULL,
  compatible_models TEXT[] NOT NULL DEFAULT '{}',
  category part_category NOT NULL,
  description TEXT,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  min_threshold INTEGER NOT NULL DEFAULT 5 CHECK (min_threshold >= 0),
  max_capacity INTEGER NOT NULL DEFAULT 50,
  unit_price NUMERIC NOT NULL DEFAULT 0 CHECK (unit_price >= 0), -- Selling MRP
  cost_price NUMERIC NOT NULL DEFAULT 0 CHECK (cost_price >= 0), -- Purchase Price
  location_rack TEXT NOT NULL DEFAULT 'RACK-A1',
  location_shelf TEXT NOT NULL DEFAULT 'SH-01',
  location_bin TEXT NOT NULL DEFAULT 'BIN-01',
  supplier_name TEXT DEFAULT 'Authorized OEM Distribution',
  status part_status NOT NULL DEFAULT 'healthy',
  is_oem_genuine BOOLEAN NOT NULL DEFAULT true,
  unit_of_measure TEXT NOT NULL DEFAULT 'Units',
  is_demo_data BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast searching by SKU, Brand, Category, and Name
CREATE INDEX IF NOT EXISTS idx_parts_sku ON public.parts(sku);
CREATE INDEX IF NOT EXISTS idx_parts_brand ON public.parts(brand);
CREATE INDEX IF NOT EXISTS idx_parts_category ON public.parts(category);
CREATE INDEX IF NOT EXISTS idx_parts_name ON public.parts USING gin(to_tsvector('english', name));

-- Trigger: Automatically update 'updated_at' and 'status' on stock modification
CREATE OR REPLACE FUNCTION public.handle_part_status_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  IF NEW.stock = 0 THEN
    NEW.status = 'out-of-stock';
  ELSIF NEW.stock <= NEW.min_threshold THEN
    NEW.status = 'low-stock';
  ELSE
    NEW.status = 'healthy';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_part_status_update
BEFORE INSERT OR UPDATE ON public.parts
FOR EACH ROW
EXECUTE FUNCTION public.handle_part_status_update();

-- 6. INVENTORY TRANSACTIONS TABLE (Audit Log)
CREATE TABLE IF NOT EXISTS public.inventory_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference_number TEXT NOT NULL,
  type transaction_type NOT NULL,
  part_id UUID REFERENCES public.parts(id) ON DELETE SET NULL,
  part_sku TEXT NOT NULL,
  part_name TEXT NOT NULL,
  brand bike_brand NOT NULL,
  model TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  operator_name TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to parts" ON public.parts FOR SELECT USING (true);
CREATE POLICY "Allow authenticated full access to parts" ON public.parts FOR ALL USING (true);

CREATE POLICY "Allow public read access to transactions" ON public.inventory_transactions FOR SELECT USING (true);
CREATE POLICY "Allow authenticated full access to transactions" ON public.inventory_transactions FOR ALL USING (true);

