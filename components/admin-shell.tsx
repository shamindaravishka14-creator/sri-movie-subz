import { AdminSidebar } from "@/components/admin-sidebar";
export function AdminShell({ children }: { children: React.ReactNode }) {
  return <div className="admin-layout"><AdminSidebar/><main className="admin-main">{children}</main></div>;
}
