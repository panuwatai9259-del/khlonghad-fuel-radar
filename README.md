# Khlonghad Fuel Radar — เวอร์ชันใช้งานจริง

โปรเจกต์นี้เป็นเว็บ Next.js ที่พร้อม deploy ขึ้น Vercel และเชื่อม Supabase เพื่อใช้งานจริงได้ โดยมีทั้งหน้าสาธารณะ, API และหน้าหลังบ้านพื้นฐาน

## สิ่งที่มีในชุดนี้
- หน้าเว็บสาธารณะค้นหา/กรองปั๊ม
- ปุ่มรายงานสถานะน้ำมันจากผู้ใช้งาน
- API `/api/stations` และ `/api/reports`
- หน้า `/admin` สำหรับเพิ่มสถานีใหม่
- SQL schema สำหรับสร้างฐานข้อมูลใน Supabase
- fallback mock data ถ้ายังไม่ได้ตั้งค่า env

## 1) ติดตั้งและรันในเครื่อง
```bash
npm install
npm run dev
```

## 2) ตั้งค่า Supabase
1. สร้างโปรเจกต์ใน Supabase
2. เปิด SQL Editor
3. วางไฟล์ `supabase/schema.sql` แล้วรัน
4. copy ค่าเหล่านี้มาใส่ใน `.env.local`

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_PASSWORD=ตั้งรหัสสำหรับหน้า admin
```

## 3) ใส่ข้อมูลสถานีครั้งแรก
- เข้า `/admin`
- ใส่ `ADMIN_PASSWORD`
- เพิ่มสถานีจากฟอร์ม

หรือจะ insert ตรงใน Supabase ก็ได้

## 4) Deploy ขึ้น Vercel
1. push โปรเจกต์นี้ขึ้น GitHub
2. import repo เข้า Vercel
3. ตั้ง Environment Variables ตาม `.env.example`
4. Deploy

## 5) สิ่งที่ควรทำต่อถ้าจะใช้จริงแบบเต็ม
- เปลี่ยนแผนที่จำลองเป็น MapLibre หรือ Leaflet
- ทำระบบ login ผู้ดูแลด้วย Supabase Auth
- เพิ่ม rate limit สำหรับ API รายงาน
- เพิ่มหน้าแก้ไข/ลบสถานีในหลังบ้าน
- ผูก GPS ตำแหน่งผู้ใช้เพื่อเรียงใกล้สุดจริง

## โครงสร้างสำคัญ
- `app/page.tsx` หน้าเว็บหลัก
- `app/admin/page.tsx` หน้าหลังบ้านเพิ่มสถานี
- `app/api/stations/route.ts` API สถานี
- `app/api/reports/route.ts` API รายงาน
- `supabase/schema.sql` โครงสร้างฐานข้อมูล
- `.env.example` ตัวอย่าง env

## หมายเหตุ
ถ้ายังไม่ตั้งค่า Supabase หน้าเว็บจะยังเปิดได้ แต่จะใช้ข้อมูลตัวอย่างและปุ่มรายงานจะยังไม่บันทึกจริง
