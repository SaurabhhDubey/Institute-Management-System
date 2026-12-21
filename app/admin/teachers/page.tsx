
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
        <div className="min-h-screen bg-gray-50 p-8">

            {/* Back Navigation */}
            <Link
                href="/admin/dashboard"
                className="mb-6 inline-flex items-center gap-2 text-blue-600"
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </Link>

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                    Teacher Management
                </h1>

                <p className="mt-2 text-gray-500">
                    View and manage registered teachers.
                </p>
            </div>

            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">Total Teachers</p>
                    <h2 className="mt-2 text-3xl font-bold text-gray-900">
                        {teachers.length}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">Pending Teachers</p>
                    <h2 className="mt-2 text-3xl font-bold text-yellow-600">
                        {pendingTeachers}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-6">
                    <p className="text-gray-500">Approved Teachers</p>
                    <h2 className="mt-2 text-3xl font-bold text-green-600">
                        {approvedTeachers}
                    </h2>
                </div>

            </div>

            {/* Teacher Table */}
            <div className="overflow-x-auto rounded-xl border bg-white">

                <table className="w-full text-left text-sm text-gray-700">

                    <thead className="border-b bg-gray-100">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Employee ID</th>
                            <th className="p-4">Department</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {teachers.length === 0 ? (

                            <tr>
                                <td
                                    colSpan={6}
                                    className="p-8 text-center text-gray-500"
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
                                    <td className="p-4 font-medium">
                                        {teacher.user.firstName}{" "}
                                        {teacher.user.lastName}
                                    </td>

                                    <td className="p-4">
                                        {teacher.user.email}
                                    </td>

                                    <td className="p-4">
                                        {teacher.employeeId}
                                    </td>

                                    <td className="p-4">
                                        {teacher.department}
                                    </td>

                                    <td className="p-4">
                                        <TeacherStatus status={teacher.status} />
                                    </td>

                                    <td className="p-4">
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
