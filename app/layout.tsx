import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Khlonghad Fuel Radar',
  description: 'เว็บไซต์เช็กสถานะน้ำมันในคลองหาดและพื้นที่ใกล้เคียง แบบใช้งานจริงด้วย Next.js + Supabase'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
