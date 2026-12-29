import { requireAdmin } from "@/lib/auth";
import { getAdSlots } from "@/lib/data";
import { AdminShell } from "@/components/admin-shell";
import { AdsManagerForm } from "@/components/ads-manager-form";
export const dynamic = "force-dynamic";
export default async function AdminAdsPage() {
  await requireAdmin();
  const slots = await getAdSlots();
  return <AdminShell><div className="admin-topline"><div><span className="eyebrow">REVENUE & MONETIZATION</span><h1>Ads Manager</h1><p>Manage Adsterra ads and their placements across your website.</p></div></div><AdsManagerForm initial={slots}/><div className="admin-note"><strong>Ad code safety</strong><span>Ad code runs inside a sandboxed frame. Some Adsterra formats, especially pop-under scripts, may be limited by browser popup protection. Test each ad placement after saving.</span></div></AdminShell>;
}
