import type { Metadata } from "next";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: "Admin — Sheriff & Umu",
  robots: { index: false, follow: false },
};

/** Auth is enforced by src/proxy.ts. Login lives outside this group. */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="su-admin">
      <AdminSidebar />
      <div className="su-panel">{children}</div>
    </div>
  );
}
