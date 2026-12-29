import { requireAdmin } from "@/lib/auth";
import { getAdSlots } from "@/lib/data";
import { AdminShell } from "@/components/admin-shell";
import { AdsManagerForm } from "@/components/ads-manager-form";

export const dynamic = "force-dynamic";

export default async function AdminAdsPage() {
  await requireAdmin();
  const ad = await getAdSlots();

  return (
    <AdminShell>
      <div className="admin-topline">
        <div>
          <span className="eyebrow">REVENUE & MONETIZATION</span>
          <h1>Ads Manager</h1>
          <p>Manage the advertisement displayed across your website.</p>
        </div>
      </div>
      <AdsManagerForm initial={ad} />
    </AdminShell>
  );
}
