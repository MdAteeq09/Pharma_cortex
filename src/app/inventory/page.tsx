import { getDashboardData } from '@/app/actions/pharmacy';
import { InventoryRegistry } from '@/components/InventoryRegistry';

export const dynamic = 'force-dynamic';

export default async function InventoryPage() {
  const data = await getDashboardData();
  return <InventoryRegistry data={data} />;
}
