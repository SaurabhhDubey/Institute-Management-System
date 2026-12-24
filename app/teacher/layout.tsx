import { requireRole } from "@/lib/auth";
import DashboardSidebar from "@/components/shared/DashboardSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole("TEACHER");

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">

      <DashboardSidebar
        role="TEACHER"
        userName={`${user.firstName} ${user.lastName}`}
      />

      <main className="min-w-0 flex-1">
        {children}
      </main>

    </div>
  );
}