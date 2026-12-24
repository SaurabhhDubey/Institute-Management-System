import { requireRole } from "@/lib/auth";

import {
  User,
  Mail,
  Phone,
  BookOpen,
  IdCard,
  ShieldCheck,
} from "lucide-react";

export default async function TeacherDashboard() {

  const user = await requireRole("TEACHER");

  const teacher = user.teacher;

  const profileDetails = [
    {
      label: "Full Name",
      value: `${user.firstName} ${user.lastName}`,
      icon: User,
    },
    {
      label: "Email",
      value: user.email,
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: user.phone ?? "Not provided",
      icon: Phone,
    },
    {
      label: "Employee ID",
      value: teacher?.employeeId ?? "Not assigned",
      icon: IdCard,
    },
    {
      label: "Department",
      value: teacher?.department ?? "Not assigned",
      icon: BookOpen,
    },
    {
      label: "Role",
      value: user.role,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* Header */}

      <div className="mb-6 md:mb-8">

        <h1 className="break-words text-2xl font-bold text-gray-900 md:text-3xl">
          Welcome, {user.firstName}!
        </h1>

        <p className="mt-2 text-sm text-gray-500 md:text-base">
          Institute Management System - Teacher Panel
        </p>

      </div>

      {/* Approval Status */}

      <div className="mb-6 flex items-center gap-3
        rounded-xl border border-green-200
        bg-green-50 p-4 text-green-700 md:mb-8">

        <ShieldCheck size={24} className="shrink-0" />

        <div className="min-w-0">
          <p className="font-semibold">
            Account Approved
          </p>

          <p className="text-sm">
            Your teacher account has been verified
            by the administrator.
          </p>
        </div>

      </div>

      {/* Profile Information */}

      <div className="rounded-xl border bg-white p-4 md:p-6">

        <h2 className="mb-4 text-lg font-semibold text-gray-900 md:mb-6 md:text-xl">
          Teacher Profile
        </h2>

        <div className="grid grid-cols-1 gap-4
          sm:grid-cols-2 md:grid-cols-1
          lg:grid-cols-2 xl:grid-cols-3">

          {profileDetails.map((item) => (

            <div
              key={item.label}
              className="flex min-w-0 items-center gap-3
              rounded-lg border p-3 sm:gap-4 sm:p-4"
            >

              <div className="shrink-0 rounded-lg
                bg-blue-100 p-3 text-blue-600">

                <item.icon size={22} />

              </div>

              <div className="min-w-0">

                <p className="text-sm text-gray-500">
                  {item.label}
                </p>

                <p className="break-words font-medium text-gray-900">
                  {item.value}
                </p>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}