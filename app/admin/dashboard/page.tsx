import { requireRole } from "@/lib/auth";
import { getAdminDashboardStats } from "@/lib/services/admin.service";
import Link from "next/link";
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
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="break-words text-2xl font-bold text-gray-900 md:text-3xl">
          Welcome, {user.firstName}!
        </h1>

        <p className="mt-2 text-sm text-gray-500 md:text-base">
          St Marrys - Admin Panel
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 lg:gap-6">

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

      {/* Management Buttons */}
      <div className="mt-6 flex flex-wrap gap-3 md:mt-8 md:gap-4">

        <Link
          href="/admin/teachers"
          className="w-full rounded-lg bg-blue-600 px-5 py-3
          text-center font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          Manage Teachers
        </Link>

        <Link
          href="/admin/students"
          className="w-full rounded-lg bg-indigo-600 px-5 py-3
          text-center font-medium text-white hover:bg-indigo-700 sm:w-auto"
        >
          Manage Students
        </Link>

      </div>

      {/* Admin Information */}
      <div className="mt-6 break-words rounded-xl border bg-white p-4 text-gray-500 md:mt-8 md:p-6">

        <h2 className="mb-4 text-lg font-semibold text-gray-500 md:text-xl">
          Administrator Information
        </h2>

        <p>Name: {user.firstName} {user.lastName}</p>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>

      </div>

    </div>
  );
}