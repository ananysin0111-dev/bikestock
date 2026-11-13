export type BikeBrand = 'Hero' | 'Honda' | 'Bajaj' | 'TVS' | 'Royal Enfield';

export type VehicleType = 'Scooter' | 'Motorcycle';

export interface BikeModel {
  id: string;
  brand: BikeBrand;
  name: string;
  vehicleType: VehicleType;
  engineCc: number; // engine capacity in cc
  yearRange: string;
  popularCategory: string;
  series?: string;
  imageIcon?: string;
  totalPartsCount: number;
  isDiscontinued?: boolean; // For older/legacy Hero models
}

export type PartCategory = 
  | 'Engine'
  | 'Clutch and Transmission'
  | 'Brakes'
  | 'Electrical'
  | 'Fuel System'
  | 'Suspension'
  | 'Wheels and Tyres'
  | 'Body Parts'
  | 'Filters and Lubricants'
  | 'Nuts, Bolts and Hardware';

export type OemNumberStatus = 'Verified' | 'Unverified';

export interface SparePart {
  id: string;
  sku: string;
  oemNumber: string;
  oemNumberStatus?: OemNumberStatus; // Marked as Verified or Unverified (requirement 5)
  name: string;
  brand: BikeBrand;
  compatibleModels: string[]; // model names
  vehicleType?: VehicleType | 'Universal';
  category: PartCategory;
  description: string;
  stock: number; // Current quantity in stock
  minThreshold: number; // Minimum stock level for alerts
  maxCapacity: number;
  unitPrice: number; // Selling MRP
  costPrice: number; // Purchase price
  location: {
    rack: string;
    shelf: string;
    bin: string;
  };
  supplierId: string;
  supplierName: string;
  status: 'healthy' | 'low-stock' | 'out-of-stock';
  isOemGenuine: boolean;
  unitOfMeasure: 'Units' | 'Sets' | 'Litres' | 'Pairs';
  lastRestocked: string;
  lastDispensed: string;
  isDemoData?: boolean; // Flag to identify sample vs user-created parts
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePartInput {
  sku: string;
  name: string;
  brand: BikeBrand;
  compatibleModels: string[];
  vehicleType?: VehicleType | 'Universal';
  category: PartCategory;
  stock: number;
  costPrice: number;
  unitPrice: number;
  minThreshold: number;
  maxCapacity?: number;
  oemNumber?: string;
  oemNumberStatus?: OemNumberStatus;
  description?: string;
  location?: {
    rack: string;
    shelf: string;
    bin: string;
  };
  supplierName?: string;
  unitOfMeasure?: 'Units' | 'Sets' | 'Litres' | 'Pairs';
  isDemoData?: boolean;
}

export interface UpdatePartInput {
  sku?: string;
  name?: string;
  brand?: BikeBrand;
  compatibleModels?: string[];
  vehicleType?: VehicleType | 'Universal';
  category?: PartCategory;
  stock?: number;
  costPrice?: number;
  unitPrice?: number;
  minThreshold?: number;
  maxCapacity?: number;
  oemNumber?: string;
  oemNumberStatus?: OemNumberStatus;
  description?: string;
  location?: {
    rack: string;
    shelf: string;
    bin: string;
  };
  supplierName?: string;
  unitOfMeasure?: 'Units' | 'Sets' | 'Litres' | 'Pairs';
}

export interface CreateModelInput {
  brand: BikeBrand;
  name: string;
  vehicleType: VehicleType;
  engineCc: number;
  yearRange: string;
  popularCategory?: string;
  isDiscontinued?: boolean;
}

export type TransactionType = 'STOCK_IN' | 'STOCK_OUT' | 'WORKSHOP_JOB';

export interface InventoryTransaction {
  id: string;
  timestamp: string;
  type: TransactionType;
  partId: string;
  partSku: string;
  partName: string;
  brand: BikeBrand;
  model: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  referenceNumber: string; // GRN#, INV#, or JC#
  operatorName: string;
  status: 'COMPLETED' | 'PENDING' | 'CANCELLED';
  notes?: string;
}

export interface WorkshopBay {
  id: string;
  bayNumber: number;
  name: string;
  status: 'OCCUPIED' | 'AVAILABLE' | 'MAINTENANCE';
  currentJobCard?: WorkshopJobCard;
}

export interface WorkshopJobCard {
  id: string;
  jobCardNumber: string;
  bayId: string;
  customerName: string;
  customerPhone: string;
  vehicleRegNumber: string;
  brand: BikeBrand;
  model: string;
  serviceType: 'General Periodic Service' | 'Major Engine Overhaul' | 'Brake System Rebuild' | 'Electrical Repair' | 'Chain & Sprocket Replacement';
  technicianId: string;
  technicianName: string;
  openedAt: string;
  status: 'IN_PROGRESS' | 'WAITING_PARTS' | 'READY_TESTING' | 'COMPLETED';
  partsConsumed: {
    partId: string;
    sku: string;
    name: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  laborCharges: number;
  estimatedCompletion: string;
}

export interface Supplier {
  id: string;
  name: string;
  code: string;
  brandAffiliation: BikeBrand | 'Multibrand OEM';
  categorySpecialty: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  leadTimeDays: number;
  rating: number; // 1 to 5
  status: 'Active' | 'Preferred' | 'Under Review';
  outstandingOrdersCount: number;
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  role: 'Master Technician' | 'Inventory Specialist' | 'Service Advisor' | 'Workshop Manager' | 'Parts Storekeeper';
  brandSpecialties: BikeBrand[];
  phone: string;
  email: string;
  activeJobCards: number;
  partsIssuedToday: number;
  shift: 'Morning (08:00 - 17:00)' | 'Evening (13:00 - 22:00)';
  avatarInitials: string;
}

export type NavItemKey = 
  | 'dashboard'
  | 'catalogue'
  | 'stock-in'
  | 'stock-out'
  | 'workshop'
  | 'employees'
  | 'suppliers'
  | 'reports'
  | 'settings';
