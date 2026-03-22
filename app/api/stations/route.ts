import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { getStations } from '@/lib/server-data';

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export async function GET() {
  const result = await getStations();
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || request.headers.get('x-admin-password') !== adminPassword) return unauthorized();

  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'ยังไม่ได้ตั้งค่า Supabase' }, { status: 400 });

  const body = await request.json();
  const payload = {
    name: body.name,
    brand: body.brand,
    district: body.district,
    province: body.province,
    address: body.address,
    lat: Number(body.lat),
    lng: Number(body.lng),
    distance_km: Number(body.distance_km || 0),
    diesel_status: 'available',
    gas95_status: 'available',
    gas91_status: 'available',
    e20_status: 'available'
  };

  const { data, error } = await supabase.from('stations').insert(payload).select('id,name').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, station: data });
}
