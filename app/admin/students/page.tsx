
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
    <div className="min-h-screen bg-gray-50 p-8">

      <Link
        href="/admin/dashboard"
        className="mb-6 inline-flex items-center gap-2 text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Student Management
        </h1>

        <p className="mt-2 text-gray-500">
          Manage students and verify enrollment.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4
        sm:grid-cols-2 lg:grid-cols-4">

        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border bg-white p-6"
          >
            <p className="text-gray-500">
              {item.label}
            </p>

            <h2 className={`mt-2 text-3xl font-bold ${item.color}`}>
              {item.value}
            </h2>
          </div>
        ))}

      </div>

      {/* Student Table */}
      <div className="overflow-x-auto rounded-xl border bg-white">

        <table className="w-full text-left text-sm text-gray-700">

          <thead className="border-b bg-gray-100">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Roll Number</th>
              <th className="p-4">Class</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>

            {students.length === 0 ? (

              <tr>
                <td
                  colSpan={6}
                  className="p-8 text-center text-gray-500"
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

                  <td className="p-4 font-medium">
                    {student.user.firstName}{" "}
                    {student.user.lastName}
                  </td>

                  <td className="p-4">
                    {student.user.email}
                  </td>

                  <td className="p-4">
                    {student.rollNumber}
                  </td>

                  <td className="p-4">
                    {student.class}
                  </td>

                  <td className="p-4">
                    <TeacherStatus status={student.status} />
                  </td>

                  <td className="p-4">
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
