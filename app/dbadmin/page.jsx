import { isAdmin } from '../../lib/auth';
import AdminDashboard from '../../components/AdminDashboard';
import AdminLogin from '../../components/AdminLogin';

export const metadata = { title: 'Private Console' };
export const dynamic = 'force-dynamic';

export default async function PrivateConsolePage() {
  if (!(await isAdmin())) return <AdminLogin />;
  return <AdminDashboard />;
}
