import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import TeacherActions from "@/components/admin/TeacherActions";

import { getAllTeachers } from "@/lib/services/teacher.service";
import TeacherStatus from "@/components/admin/TeacherStatus";

export default async function TeachersPage() {

  const teachers = await getAllTeachers();

  const pendingTeachers = teachers.filter(
    (teacher) => teacher.status === "PENDING"
  ).length;

  const approvedTeachers = teachers.filter(
    (teacher) => teacher.status === "APPROVED"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* Back Navigation */}

      <Link
        href="/admin/dashboard"
        className="mb-4 inline-flex items-center gap-2 text-sm text-blue-600 md:mb-6 md:text-base"
      >
        <ArrowLeft size={18} className="shrink-0" />
        Back to Dashboard
      </Link>

      {/* Header */}

      <div className="mb-6 md:mb-8">

        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          Teacher Management
        </h1>

        <p className="mt-2 text-sm text-gray-500 md:text-base">
          View and manage registered teachers.
        </p>

      </div>

      {/* Statistics */}

      <div className="mb-6 grid grid-cols-1 gap-4
        sm:grid-cols-2 md:grid-cols-1
        lg:grid-cols-2 xl:grid-cols-3 md:mb-8">

        <div className="rounded-xl border bg-white p-4 md:p-6">

          <p className="text-sm text-gray-500 md:text-base">
            Total Teachers
          </p>

          <h2 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
            {teachers.length}
          </h2>

        </div>

        <div className="rounded-xl border bg-white p-4 md:p-6">

          <p className="text-sm text-gray-500 md:text-base">
            Pending Teachers
          </p>

          <h2 className="mt-2 text-2xl font-bold text-yellow-600 md:text-3xl">
            {pendingTeachers}
          </h2>

        </div>

        <div className="rounded-xl border bg-white p-4 md:p-6">

          <p className="text-sm text-gray-500 md:text-base">
            Approved Teachers
          </p>

          <h2 className="mt-2 text-2xl font-bold text-green-600 md:text-3xl">
            {approvedTeachers}
          </h2>

        </div>

      </div>

      {/* Teacher Table */}

      <div className="w-full min-w-0 overflow-x-auto rounded-xl border bg-white">

        <table className="w-full min-w-[850px] text-left text-sm text-gray-700">

          <thead className="border-b bg-gray-100">

            <tr className="whitespace-nowrap">
              <th className="p-3 md:p-4">Name</th>
              <th className="p-3 md:p-4">Email</th>
              <th className="p-3 md:p-4">Employee ID</th>
              <th className="p-3 md:p-4">Department</th>
              <th className="p-3 md:p-4">Status</th>
              <th className="p-3 md:p-4">Actions</th>
            </tr>

          </thead>

          <tbody>

            {teachers.length === 0 ? (

              <tr>
                <td
                  colSpan={6}
                  className="p-6 text-center text-gray-500 md:p-8"
                >
                  No teachers registered yet.
                </td>
              </tr>

            ) : (

              teachers.map((teacher) => (

                <tr
                  key={teacher.id}
                  className="border-b hover:bg-gray-50"
                >

                  <td className="p-3 font-medium md:p-4">
                    {teacher.user.firstName}{" "}
                    {teacher.user.lastName}
                  </td>

                  <td className="p-3 break-words md:p-4">
                    {teacher.user.email}
                  </td>

                  <td className="whitespace-nowrap p-3 md:p-4">
                    {teacher.employeeId}
                  </td>

                  <td className="p-3 md:p-4">
                    {teacher.department}
                  </td>

                  <td className="whitespace-nowrap p-3 md:p-4">
                    <TeacherStatus status={teacher.status} />
                  </td>

                  <td className="whitespace-nowrap p-3 md:p-4">
                    <TeacherActions
                      teacherId={teacher.id}
                      status={teacher.status}
                    />
                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}