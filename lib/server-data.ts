import { mockReports, mockStations } from './mock-data';
import { getSupabaseAdmin } from './supabase/server';
import type { FuelReport, FuelStatus, Station } from './types';
import { timeAgo } from './utils';

function mapStationRow(row: any): Station {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    district: row.district,
    province: row.province,
    address: row.address,
    lat: Number(row.lat),
    lng: Number(row.lng),
    distance: Number(row.distance_km ?? 0),
    updatedAt: timeAgo(row.updated_at ?? row.created_at ?? new Date()),
    reports: Number(row.report_count ?? 0),
    fuels: {
      diesel: row.diesel_status as FuelStatus,
      gas95: row.gas95_status as FuelStatus,
      gas91: row.gas91_status as FuelStatus,
      e20: row.e20_status as FuelStatus
    }
  };
}

export async function getStations(): Promise<{ stations: Station[]; source: 'supabase' | 'mock' }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { stations: mockStations, source: 'mock' };

  const { data, error } = await supabase
    .from('stations')
    .select('*')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error || !data) return { stations: mockStations, source: 'mock' };
  return { stations: data.map(mapStationRow), source: 'supabase' };
}

export async function getRecentReports(limit = 20): Promise<FuelReport[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return mockReports;

  const { data } = await supabase
    .from('fuel_reports')
    .select('id, station_id, fuel_type, status, reporter_name, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);

  return (data as FuelReport[]) || mockReports;
}
