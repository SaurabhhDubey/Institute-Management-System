
import { requireRole } from "@/lib/auth";
import { getAdminDashboardStats } from "@/lib/services/admin.service";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import StatsCard from "@/components/admin/StatsCard";

import {
  Users,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Clock,
} from "lucide-react";

export default async function AdminDashboard() {
  const user = await requireRole("ADMIN");

  const stats = await getAdminDashboardStats();

  return (
    <div className="min-h-screen bg-gray-50 p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user.firstName}!
          </h1>

          <p className="mt-2 text-gray-500">
            St Marrys - Admin Panel
          </p>
        </div>

        

      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatsCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          color="bg-blue-100 text-blue-600"
        />

        <StatsCard
          title="Total Students"
          value={stats.totalStudents}
          icon={GraduationCap}
          color="bg-green-100 text-green-600"
        />

        <StatsCard
          title="Total Teachers"
          value={stats.totalTeachers}
          icon={BookOpen}
          color="bg-purple-100 text-purple-600"
        />

        <StatsCard
          title="Total Admins"
          value={stats.totalAdmins}
          icon={ShieldCheck}
          color="bg-orange-100 text-orange-600"
        />
        <StatsCard
  title="Pending Teachers"
  value={stats.pendingTeachers}
  icon={Clock}
  color="bg-yellow-100 text-yellow-600"
/>
<StatsCard
  title="Pending Students"
  value={stats.pendingStudents}
  icon={Clock}
  color="text-orange-600"
/>

      </div>

    
<div className="mt-8 flex flex-wrap gap-4">

  <Link
    href="/admin/teachers"
    className="rounded-lg bg-blue-600 px-5 py-3
    font-medium text-white hover:bg-blue-700"
  >
    Manage Teachers
  </Link>

  <Link
    href="/admin/students"
    className="rounded-lg bg-indigo-600 px-5 py-3
    font-medium text-white hover:bg-indigo-700"
  >
    Manage Students
  </Link>

</div>


      {/* Admin Information */}
      <div className="mt-8 rounded-xl border bg-white p-6 text-gray-500">

        <h2 className="mb-4 text-xl font-semibold text-gray-500">
          Administrator Information
        </h2>

        <p>Name: {user.firstName} {user.lastName}</p>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>

      </div>

    </div>
  );
}
