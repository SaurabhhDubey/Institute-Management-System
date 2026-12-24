import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { getAllStudents } from "@/lib/services/student.service";
import TeacherStatus from "@/components/admin/TeacherStatus";
import ApprovalActions from "@/components/admin/ApprovalActions";

export default async function StudentsPage() {

  const students = await getAllStudents();

  const stats = [
    {
      label: "Total Students",
      value: students.length,
      color: "text-gray-900",
    },
    {
      label: "Pending Students",
      value: students.filter(
        (s) => s.status === "PENDING"
      ).length,
      color: "text-yellow-600",
    },
    {
      label: "Approved Students",
      value: students.filter(
        (s) => s.status === "APPROVED"
      ).length,
      color: "text-green-600",
    },
    {
      label: "Rejected Students",
      value: students.filter(
        (s) => s.status === "REJECTED"
      ).length,
      color: "text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      <Link
        href="/admin/dashboard"
        className="mb-4 inline-flex items-center gap-2 text-sm text-blue-600 md:mb-6 md:text-base"
      >
        <ArrowLeft size={18} className="shrink-0" />
        Back to Dashboard
      </Link>

      <div className="mb-6 md:mb-8">

        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          Student Management
        </h1>

        <p className="mt-2 text-sm text-gray-500 md:text-base">
          Manage students and verify enrollment.
        </p>

      </div>

      {/* Statistics */}

      <div className="mb-6 grid grid-cols-1 gap-4
        sm:grid-cols-2 md:grid-cols-1
        lg:grid-cols-2 2xl:grid-cols-4 md:mb-8">

        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border bg-white p-4 md:p-6"
          >

            <p className="text-sm text-gray-500 md:text-base">
              {item.label}
            </p>

            <h2 className={`mt-2 text-2xl font-bold md:text-3xl ${item.color}`}>
              {item.value}
            </h2>

          </div>
        ))}

      </div>

      {/* Student Table */}

      <div className="w-full min-w-0 overflow-x-auto rounded-xl border bg-white">

        <table className="w-full min-w-[850px] text-left text-sm text-gray-700">

          <thead className="border-b bg-gray-100">

            <tr className="whitespace-nowrap">
              <th className="p-3 md:p-4">Name</th>
              <th className="p-3 md:p-4">Email</th>
              <th className="p-3 md:p-4">Roll Number</th>
              <th className="p-3 md:p-4">Class</th>
              <th className="p-3 md:p-4">Status</th>
              <th className="p-3 md:p-4">Actions</th>
            </tr>

          </thead>

          <tbody>

            {students.length === 0 ? (

              <tr>
                <td
                  colSpan={6}
                  className="p-6 text-center text-gray-500 md:p-8"
                >
                  No students registered yet.
                </td>
              </tr>

            ) : (

              students.map((student) => (

                <tr
                  key={student.id}
                  className="border-b hover:bg-gray-50"
                >

                  <td className="p-3 font-medium md:p-4">
                    {student.user.firstName}{" "}
                    {student.user.lastName}
                  </td>

                  <td className="p-3 break-words md:p-4">
                    {student.user.email}
                  </td>

                  <td className="whitespace-nowrap p-3 md:p-4">
                    {student.rollNumber}
                  </td>

                  <td className="p-3 md:p-4">
                    {student.class}
                  </td>

                  <td className="whitespace-nowrap p-3 md:p-4">
                    <TeacherStatus status={student.status} />
                  </td>

                  <td className="whitespace-nowrap p-3 md:p-4">
                    <ApprovalActions
                      id={student.id}
                      status={student.status}
                      type="students"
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