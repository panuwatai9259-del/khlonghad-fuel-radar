'use client';

import { useState } from 'react';

const emptyForm = {
  name: '',
  brand: '',
  district: '',
  province: 'สระแก้ว',
  address: '',
  lat: '',
  lng: '',
  distance_km: ''
};

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/stations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password
        },
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || 'บันทึกไม่สำเร็จ');
        return;
      }
      setMessage('เพิ่มสถานีเรียบร้อยแล้ว');
      setForm(emptyForm);
    } catch {
      setMessage('เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell admin-shell">
      <section className="card section-card">
        <h1>หลังบ้านผู้ดูแล</h1>
        <p className="muted">ใช้หน้านี้เพิ่มสถานีน้ำมันใหม่เข้าสู่ระบบ</p>
        <form className="admin-form" onSubmit={submit}>
          <input className="input" type="password" placeholder="Admin password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <input className="input" placeholder="ชื่อสถานี" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="แบรนด์" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <input className="input" placeholder="อำเภอ" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          <input className="input" placeholder="จังหวัด" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} />
          <input className="input" placeholder="ที่อยู่" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input className="input" placeholder="Latitude" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
          <input className="input" placeholder="Longitude" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} />
          <input className="input" placeholder="ระยะทาง (กม.)" value={form.distance_km} onChange={(e) => setForm({ ...form, distance_km: e.target.value })} />
          <button className="button primary" disabled={loading}>{loading ? 'กำลังบันทึก...' : 'เพิ่มสถานี'}</button>
        </form>
        {message && <p className="admin-message">{message}</p>}
        <p className="tiny muted">ตั้งค่า ADMIN_PASSWORD ในไฟล์ .env.local ก่อนใช้งานหน้านี้</p>
      </section>
    </main>
  );
}
