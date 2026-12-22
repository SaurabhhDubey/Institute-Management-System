
import { requireRole } from "@/lib/auth";
import TeacherSidebar from "@/components/teacher/TeacherSidebar";
import DashboardSidebar from "@/components/shared/DashboardSidebar";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("TEACHER");

  return (
    <div className="flex min-h-screen bg-gray-50">
    
     <DashboardSidebar role="TEACHER" />
      <main className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}
