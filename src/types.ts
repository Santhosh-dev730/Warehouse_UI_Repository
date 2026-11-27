export type UserRole = 'admin' | 'auditor' | 'technician';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  is_active: boolean;
  date_joined?: string;
}

export interface PalletInfo {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  loaded_at: string;
  loaded_by: string | null;
  location_code?: string | null;
}

export interface WarehouseLocation {
  code: string;
  row: number;
  col: string;
  is_transfer_point: boolean;
  is_occupied: boolean;
  pallet: PalletInfo | null;
}

export interface WarehouseMapResponse {
  locations: WarehouseLocation[];
  summary: {
    total_storage: number;
    occupied: number;
    free: number;
  };
}

export interface ShuttleInfo {
  identifier: string;
  status: string;
  battery_percentage: number;
  updated_at: string | null;
}

export interface HistoryPoint {
  date: string;
  occupied_count: number;
  free_count: number;
}

export interface DashboardResponse {
  current: {
    total_storage: number;
    occupied: number;
    free: number;
  };
  history: HistoryPoint[];
  pallets: PalletInfo[];
}
