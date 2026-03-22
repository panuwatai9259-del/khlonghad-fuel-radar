import FuelRadarApp from '@/components/FuelRadarApp';
import { getRecentReports, getStations } from '@/lib/server-data';

export default async function Page() {
  const [{ stations, source }, reports] = await Promise.all([getStations(), getRecentReports(12)]);
  return <FuelRadarApp initialStations={stations} initialReports={reports} dataSource={source} />;
}
