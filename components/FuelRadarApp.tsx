'use client';

import { useMemo, useState } from 'react';
import type { FuelKey, FuelReport, FuelStatus, Station } from '@/lib/types';
import { fuelOptions, statusMeta } from '@/lib/types';

type Props = {
  initialStations: Station[];
  initialReports: FuelReport[];
  dataSource: 'supabase' | 'mock';
};

function StatCard({ title, value, subtitle }: { title: string; value: number | string; subtitle: string }) {
  return (
    <div className="card stat-card">
      <p className="muted small">{title}</p>
      <p className="stat-value">{value}</p>
      <p className="muted tiny">{subtitle}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: FuelStatus }) {
  const meta = statusMeta[status];
  return <span className={meta.className}>{meta.label}</span>;
}

function FuelGrid({ station }: { station: Station }) {
  return (
    <div className="fuel-grid">
      {fuelOptions.map((fuel) => (
        <div key={fuel.key} className="fuel-item">
          <p className="tiny muted">{fuel.label}</p>
          <StatusBadge status={station.fuels[fuel.key]} />
        </div>
      ))}
    </div>
  );
}

function MapMock({ items, fuel }: { items: Station[]; fuel: FuelKey }) {
  return (
    <div className="card map-card">
      <div className="map-surface">
        {items.map((station, index) => {
          const top = 16 + ((index * 15) % 62);
          const left = 11 + ((index * 18) % 75);
          const status = station.fuels[fuel];
          return (
            <div key={station.id} className="pin-wrap" style={{ top: `${top}%`, left: `${left}%` }}>
              <span className={`pin ${status}`} />
              <div className="pin-card">
                <strong>{station.name}</strong>
                <p className="tiny muted">{station.district} • {station.distance} กม.</p>
                <StatusBadge status={status} />
              </div>
            </div>
          );
        })}
        <div className="map-note">
          <strong>แผนที่พร้อมต่อของจริง</strong>
          <p className="tiny muted">
            เวอร์ชันนี้ใช้แผนที่จำลองเพื่อให้ deploy ได้ไว แต่ API และฐานข้อมูลพร้อมแล้วสำหรับต่อแผนที่จริงรอบถัดไป
          </p>
        </div>
      </div>
    </div>
  );
}

function ReportButtons({ stationId, fuel, onDone, disabled }: { stationId: number; fuel: FuelKey; onDone: (status: FuelStatus) => void; disabled?: boolean }) {
  const [loading, setLoading] = useState<FuelStatus | null>(null);

  async function submit(status: FuelStatus) {
    try {
      setLoading(status);
      const reporter = window.prompt('ชื่อผู้รายงาน (เว้นว่างได้)', 'ประชาชนคลองหาด') || '';
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ station_id: stationId, fuel_type: fuel, status, reporter_name: reporter })
      });
      const result = await response.json();
      if (!response.ok) {
        window.alert(result.error || 'บันทึกรายงานไม่สำเร็จ');
        return;
      }
      onDone(status);
      window.alert('บันทึกรายงานเรียบร้อย');
    } catch {
      window.alert('เกิดข้อผิดพลาดระหว่างส่งรายงาน');
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="report-row">
      <button disabled={disabled || loading !== null} className="mini-button" onClick={() => submit('available')}>{loading === 'available' ? 'กำลังส่ง...' : 'มี'}</button>
      <button disabled={disabled || loading !== null} className="mini-button" onClick={() => submit('low')}>{loading === 'low' ? 'กำลังส่ง...' : 'ใกล้หมด'}</button>
      <button disabled={disabled || loading !== null} className="mini-button" onClick={() => submit('out')}>{loading === 'out' ? 'กำลังส่ง...' : 'หมด'}</button>
    </div>
  );
}

export default function FuelRadarApp({ initialStations, initialReports, dataSource }: Props) {
  const [stations, setStations] = useState(initialStations);
  const [reports] = useState(initialReports);
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedFuel, setSelectedFuel] = useState<FuelKey>('diesel');
  const [tab, setTab] = useState<'stations' | 'map' | 'dashboard'>('stations');

  const brands = useMemo(() => ['all', ...Array.from(new Set(stations.map((station) => station.brand)))], [stations]);
  const districts = useMemo(() => ['all', ...Array.from(new Set(stations.map((station) => station.district)))], [stations]);

  const filtered = useMemo(() => {
    return stations.filter((station) => {
      const query = search.trim().toLowerCase();
      const matchesSearch = !query || station.name.toLowerCase().includes(query) || station.district.toLowerCase().includes(query);
      const matchesBrand = selectedBrand === 'all' || station.brand === selectedBrand;
      const matchesDistrict = selectedDistrict === 'all' || station.district === selectedDistrict;
      return matchesSearch && matchesBrand && matchesDistrict;
    });
  }, [search, selectedBrand, selectedDistrict, stations]);

  const summary = useMemo(() => {
    return {
      available: filtered.filter((station) => station.fuels[selectedFuel] === 'available').length,
      low: filtered.filter((station) => station.fuels[selectedFuel] === 'low').length,
      out: filtered.filter((station) => station.fuels[selectedFuel] === 'out').length
    };
  }, [filtered, selectedFuel]);

  function applyLocalReport(stationId: number, fuel: FuelKey, status: FuelStatus) {
    setStations((current) => current.map((station) => (
      station.id === stationId
        ? {
            ...station,
            reports: station.reports + 1,
            updatedAt: 'เมื่อสักครู่',
            fuels: { ...station.fuels, [fuel]: status }
          }
        : station
    )));
  }

  return (
    <main className="page-shell">
      <section className="hero-grid">
        <div className="hero card hero-card">
          <span className="pill">คลองหาด Fuel Radar</span>
          <h1>เว็บเช็กปั๊มน้ำมัน ใช้งานจริงได้แล้ว</h1>
          <p className="hero-copy">
            ค้นหาปั๊ม ดูสถานะน้ำมัน และให้ประชาชนช่วยรายงานได้ทันที รองรับฐานข้อมูล Supabase และ deploy บน Vercel ได้จริง
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#stations">ดูรายการปั๊ม</a>
            <a className="button secondary" href="/admin">หลังบ้านผู้ดูแล</a>
          </div>
          <div className="source-note">แหล่งข้อมูลปัจจุบัน: <strong>{dataSource === 'supabase' ? 'Supabase จริง' : 'Mock data ตัวอย่าง'}</strong></div>
        </div>

        <div className="card info-card">
          <h2>สิ่งที่เพิ่มจากเวอร์ชันเดิม</h2>
          <ul className="clean-list">
            <li>มี API สำหรับสถานีและรายงาน</li>
            <li>มีหน้าหลังบ้านเพิ่มสถานีได้</li>
            <li>มี SQL schema สำหรับสร้างฐานข้อมูลจริง</li>
            <li>พร้อมตั้งค่า env แล้ว deploy ได้เลย</li>
            <li>รายงานสถานะจากหน้าเว็บได้ทันที</li>
          </ul>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard title="ปั๊มที่แสดง" value={filtered.length} subtitle="ตามตัวกรองปัจจุบัน" />
        <StatCard title="มีน้ำมัน" value={summary.available} subtitle={`สำหรับ ${fuelOptions.find((item) => item.key === selectedFuel)?.label}`} />
        <StatCard title="ใกล้หมด" value={summary.low} subtitle="ควรโทรเช็กก่อนเดินทาง" />
        <StatCard title="หมด" value={summary.out} subtitle="อิงจากรายงานล่าสุด" />
      </section>

      <section id="stations" className="card section-card">
        <div className="toolbar">
          <input className="input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาชื่อปั๊มหรืออำเภอ" />
          <select className="input" value={selectedBrand} onChange={(event) => setSelectedBrand(event.target.value)}>
            {brands.map((brand) => <option key={brand} value={brand}>{brand === 'all' ? 'ทุกแบรนด์' : brand}</option>)}
          </select>
          <select className="input" value={selectedDistrict} onChange={(event) => setSelectedDistrict(event.target.value)}>
            {districts.map((district) => <option key={district} value={district}>{district === 'all' ? 'ทุกพื้นที่' : district}</option>)}
          </select>
        </div>

        <div className="chip-row">
          {fuelOptions.map((fuel) => (
            <button key={fuel.key} className={selectedFuel === fuel.key ? 'chip chip-active' : 'chip'} onClick={() => setSelectedFuel(fuel.key)}>
              {fuel.label}
            </button>
          ))}
        </div>

        <div className="tab-row">
          <button className={tab === 'stations' ? 'tab active' : 'tab'} onClick={() => setTab('stations')}>รายการปั๊ม</button>
          <button className={tab === 'map' ? 'tab active' : 'tab'} onClick={() => setTab('map')}>แผนที่จำลอง</button>
          <button className={tab === 'dashboard' ? 'tab active' : 'tab'} onClick={() => setTab('dashboard')}>Dashboard</button>
        </div>

        {tab === 'stations' && (
          <div className="station-grid">
            {filtered.map((station) => (
              <article key={station.id} className="station-card">
                <div className="station-top">
                  <div>
                    <h3>{station.name}</h3>
                    <p className="muted small">{station.brand} • {station.district}, {station.province}</p>
                    <p className="muted tiny">{station.address}</p>
                  </div>
                  <StatusBadge status={station.fuels[selectedFuel]} />
                </div>

                <FuelGrid station={station} />

                <div className="station-meta">
                  <span>{station.distance} กม.</span>
                  <span>{station.updatedAt}</span>
                  <span>รายงาน {station.reports} ครั้ง</span>
                </div>

                <div className="station-bottom">
                  <div>
                    <p className="tiny muted">รายงานสถานะ {fuelOptions.find((f) => f.key === selectedFuel)?.label}</p>
                    <ReportButtons
                      stationId={station.id}
                      fuel={selectedFuel}
                      disabled={dataSource !== 'supabase'}
                      onDone={(status) => applyLocalReport(station.id, selectedFuel, status)}
                    />
                  </div>
                  {dataSource !== 'supabase' && <p className="tiny muted">เปิดใช้รายงานจริงเมื่อเชื่อม Supabase แล้ว</p>}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === 'map' && <MapMock items={filtered} fuel={selectedFuel} />}

        {tab === 'dashboard' && (
          <div className="dashboard-grid">
            <div>
              {fuelOptions.map((fuel) => {
                const available = stations.filter((station) => station.fuels[fuel.key] === 'available').length;
                const low = stations.filter((station) => station.fuels[fuel.key] === 'low').length;
                const out = stations.filter((station) => station.fuels[fuel.key] === 'out').length;
                return (
                  <div key={fuel.key} className="dashboard-card">
                    <h3>{fuel.label}</h3>
                    <div className="dashboard-stats">
                      <div><span className="muted tiny">มี</span><strong>{available}</strong></div>
                      <div><span className="muted tiny">ใกล้หมด</span><strong>{low}</strong></div>
                      <div><span className="muted tiny">หมด</span><strong>{out}</strong></div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="card recent-card">
              <h3>รายงานล่าสุด</h3>
              <div className="recent-list">
                {reports.map((report) => {
                  const station = stations.find((item) => item.id === report.station_id);
                  return (
                    <div key={report.id} className="recent-item">
                      <div>
                        <strong>{station?.name || `สถานี #${report.station_id}`}</strong>
                        <p className="tiny muted">{fuelOptions.find((f) => f.key === report.fuel_type)?.label} • โดย {report.reporter_name || 'ผู้ใช้ทั่วไป'}</p>
                      </div>
                      <StatusBadge status={report.status} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
