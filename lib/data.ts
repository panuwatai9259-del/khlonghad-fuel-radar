export type FuelKey = 'diesel' | 'gas95' | 'gas91' | 'e20';
export type FuelStatus = 'available' | 'low' | 'out';

export type Station = {
  id: number;
  name: string;
  brand: string;
  district: string;
  province: string;
  distance: number;
  lat: number;
  lng: number;
  updatedAt: string;
  reports: number;
  address: string;
  fuels: Record<FuelKey, FuelStatus>;
};

export const fuelOptions: { key: FuelKey; label: string }[] = [
  { key: 'diesel', label: 'ดีเซล' },
  { key: 'gas95', label: 'แก๊สโซฮอล์ 95' },
  { key: 'gas91', label: 'แก๊สโซฮอล์ 91' },
  { key: 'e20', label: 'E20' }
];

export const stations: Station[] = [
  {
    id: 1,
    name: 'PTT คลองหาด',
    brand: 'PTT',
    district: 'คลองหาด',
    province: 'สระแก้ว',
    distance: 1.2,
    lat: 13.4521,
    lng: 102.3321,
    updatedAt: '10 นาทีที่แล้ว',
    reports: 17,
    address: 'ถนนคลองหาด-เขาดิน ต.คลองหาด',
    fuels: { diesel: 'available', gas95: 'low', gas91: 'available', e20: 'available' }
  },
  {
    id: 2,
    name: 'บางจาก บ้านเขาดิน',
    brand: 'Bangchak',
    district: 'คลองหาด',
    province: 'สระแก้ว',
    distance: 3.8,
    lat: 13.4382,
    lng: 102.3511,
    updatedAt: '22 นาทีที่แล้ว',
    reports: 9,
    address: 'บ้านเขาดิน ต.คลองหาด',
    fuels: { diesel: 'out', gas95: 'available', gas91: 'low', e20: 'available' }
  },
  {
    id: 3,
    name: 'PT สระแก้ว-คลองหาด',
    brand: 'PT',
    district: 'คลองหาด',
    province: 'สระแก้ว',
    distance: 5.1,
    lat: 13.4635,
    lng: 102.3154,
    updatedAt: '35 นาทีที่แล้ว',
    reports: 13,
    address: 'ทางหลวงสายหลัก ต.คลองหาด',
    fuels: { diesel: 'low', gas95: 'available', gas91: 'available', e20: 'out' }
  },
  {
    id: 4,
    name: 'Shell วังสมบูรณ์',
    brand: 'Shell',
    district: 'วังสมบูรณ์',
    province: 'สระแก้ว',
    distance: 11.4,
    lat: 13.3254,
    lng: 102.1933,
    updatedAt: '1 ชั่วโมงที่แล้ว',
    reports: 7,
    address: 'อ.วังสมบูรณ์ จ.สระแก้ว',
    fuels: { diesel: 'available', gas95: 'available', gas91: 'out', e20: 'low' }
  },
  {
    id: 5,
    name: 'Caltex อรัญประเทศ',
    brand: 'Caltex',
    district: 'อรัญประเทศ',
    province: 'สระแก้ว',
    distance: 19.7,
    lat: 13.6889,
    lng: 102.4977,
    updatedAt: '8 นาทีที่แล้ว',
    reports: 21,
    address: 'อ.อรัญประเทศ จ.สระแก้ว',
    fuels: { diesel: 'available', gas95: 'available', gas91: 'available', e20: 'available' }
  },
  {
    id: 6,
    name: 'Esso คลองหาดใน',
    brand: 'Esso',
    district: 'คลองหาด',
    province: 'สระแก้ว',
    distance: 2.9,
    lat: 13.4477,
    lng: 102.3418,
    updatedAt: '50 นาทีที่แล้ว',
    reports: 5,
    address: 'ใจกลางตลาดคลองหาด',
    fuels: { diesel: 'low', gas95: 'out', gas91: 'low', e20: 'available' }
  }
];

export const brands = ['all', ...Array.from(new Set(stations.map((station) => station.brand)))];
export const districts = ['all', ...Array.from(new Set(stations.map((station) => station.district)))];

export const statusMeta: Record<FuelStatus, { label: string; className: string }> = {
  available: { label: 'มี', className: 'status available' },
  low: { label: 'ใกล้หมด', className: 'status low' },
  out: { label: 'หมด', className: 'status out' }
};
