import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import type { FuelKey, FuelStatus } from '@/lib/types';

const fuelColumnMap: Record<FuelKey, string> = {
  diesel: 'diesel_status',
  gas95: 'gas95_status',
  gas91: 'gas91_status',
  e20: 'e20_status'
};

export async function GET() {
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ source: 'mock', reports: [] });
  const { data, error } = await supabase.from('fuel_reports').select('*').order('created_at', { ascending: false }).limit(20);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ source: 'supabase', reports: data });
}

export async function POST(request: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'ยังไม่ได้ตั้งค่า Supabase' }, { status: 400 });

  const body = await request.json();
  const stationId = Number(body.station_id);
  const fuelType = body.fuel_type as FuelKey;
  const status = body.status as FuelStatus;
  const reporterName = (body.reporter_name || '').toString().slice(0, 80) || null;

  if (!stationId || !fuelColumnMap[fuelType] || !['available', 'low', 'out'].includes(status)) {
    return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้อง' }, { status: 400 });
  }

  const { error: reportError } = await supabase.from('fuel_reports').insert({
    station_id: stationId,
    fuel_type: fuelType,
    status,
    reporter_name: reporterName
  });
  if (reportError) return NextResponse.json({ error: reportError.message }, { status: 400 });

  const updatePayload: Record<string, string | number> = {
    [fuelColumnMap[fuelType]]: status,
    updated_at: new Date().toISOString()
  };

  const { data: currentStation } = await supabase.from('stations').select('report_count').eq('id', stationId).single();
  updatePayload.report_count = Number(currentStation?.report_count || 0) + 1;

  const { error: updateError } = await supabase.from('stations').update(updatePayload).eq('id', stationId);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
