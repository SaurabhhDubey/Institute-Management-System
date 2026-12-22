import { requireRole } from "@/lib/auth";
import DashboardSidebar from "@/components/shared/DashboardSidebar";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("STUDENT");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="STUDENT" />

      <main className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}