import { requireAdmin } from "@/lib/auth";
import { getAdSlots } from "@/lib/data";
import { AdminShell } from "@/components/admin-shell";
import { AdsManagerForm } from "@/components/ads-manager-form";

export const dynamic = "force-dynamic";

export default async function AdminAdsPage() {
  await requireAdmin();
  const ad = await getAdSlots();
  return <AdminShell>
    <div className="admin-topline"><div>
      <span className="eyebrow">REVENUE & MONETIZATION</span>
      <h1>Ads Manager</h1>
      <p>Paste and manage the Adsterra banner displayed on your homepage.</p>
    </div></div>
    <AdsManagerForm initial={ad}/>
    <div className="admin-note"><strong>Important</strong><span>Only add code from your trusted Adsterra account. Ad code runs directly on your website, as requested, so the ad provider controls its own size and display behavior. No popup or pop-under placement is added by this website.</span></div>
  </AdminShell>;
}
