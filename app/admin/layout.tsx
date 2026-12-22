
import { requireRole } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import DashboardSidebar from "@/components/shared/DashboardSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("ADMIN");

  return (
    <div className="flex min-h-screen bg-gray-50">

      
      <DashboardSidebar role="ADMIN" />

      <main className="min-w-0 flex-1">
        {children}
      </main>

    </div>
  );
}
