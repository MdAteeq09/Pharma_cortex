
import { AdminDashboard } from '@/components/AdminDashboard';
import { getDashboardData } from '@/app/actions/pharmacy';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const data = await getDashboardData();

  return (
    <div className="container mx-auto px-4 py-8">
      <AdminDashboard data={data} />
    </div>
  );
}
