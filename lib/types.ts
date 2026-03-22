export type FuelKey = 'diesel' | 'gas95' | 'gas91' | 'e20';
export type FuelStatus = 'available' | 'low' | 'out';

export type Station = {
  id: number;
  name: string;
  brand: string;
  district: string;
  province: string;
  address: string;
  lat: number;
  lng: number;
  distance: number;
  updatedAt: string;
  reports: number;
  fuels: Record<FuelKey, FuelStatus>;
};

export type FuelReport = {
  id: number;
  station_id: number;
  fuel_type: FuelKey;
  status: FuelStatus;
  reporter_name: string | null;
  created_at: string;
};

export const fuelOptions: { key: FuelKey; label: string }[] = [
  { key: 'diesel', label: 'ดีเซล' },
  { key: 'gas95', label: 'แก๊สโซฮอล์ 95' },
  { key: 'gas91', label: 'แก๊สโซฮอล์ 91' },
  { key: 'e20', label: 'E20' }
];

export const statusMeta: Record<FuelStatus, { label: string; className: string }> = {
  available: { label: 'มี', className: 'status available' },
  low: { label: 'ใกล้หมด', className: 'status low' },
  out: { label: 'หมด', className: 'status out' }
};
