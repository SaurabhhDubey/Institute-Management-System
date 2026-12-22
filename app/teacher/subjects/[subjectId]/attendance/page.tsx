
import Link from "next/link";
import { notFound } from "next/navigation";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { saveAttendance } from "@/lib/actions/attendance.actions";

import {
  getTodayDate,
  parseAttendanceDate,
} from "@/lib/utils/attendance-date";

export default async function AttendancePage({
  params,
  searchParams,
}: {
  params: Promise<{ subjectId: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  const user = await requireRole("TEACHER");

  const { subjectId } = await params;
  const query = await searchParams;

  const today = getTodayDate();

  const requestedDate =
    typeof query.date === "string"
      ? query.date
      : today;

  const dateString =
    parseAttendanceDate(requestedDate) &&
    requestedDate <= today
      ? requestedDate
      : today;

  const date = parseAttendanceDate(dateString)!;

  const subject = await prisma.subject.findFirst({
    where: {
      id: subjectId,
      teacherId: user.teacher!.id,
    },
    include: {
      class: {
        include: {
          students: {
            where: {
              status: "APPROVED",
            },
            include: {
              user: true,
              attendance: {
                where: {
                  subjectId,
                  date,
                },
              },
            },
            orderBy: {
              rollNumber: "asc",
            },
          },
        },
      },
    },
  });

  if (!subject) {
    notFound();
  }

  const students = subject.class.students;

  return (
    <div className="p-8 text-gray-900">

      <Link
        href="/teacher/subjects"
        className="text-sm text-blue-600"
      >
        Back to My Subjects
      </Link>

      <h1 className="mt-4 text-3xl font-bold">
        Mark Attendance
      </h1>

      <p className="mb-8 text-gray-500">
        {subject.name} — {subject.class.name}
      </p>

      <form
        method="GET"
        className="mb-6 flex items-center gap-4"
      >
        <label htmlFor="date">Attendance Date</label>

        <input
          id="date"
          type="date"
          name="date"
          defaultValue={dateString}
          max={today}
          required
          className="rounded-lg border bg-white p-3"
        />

        <button
          type="submit"
          className="rounded-lg bg-gray-800
            px-5 py-3 text-white"
        >
          Load
        </button>
      </form>

      <form
        key={`${subjectId}-${dateString}`}
        action={saveAttendance}
      >
        <input
          type="hidden"
          name="subjectId"
          value={subjectId}
        />

        <input
          type="hidden"
          name="date"
          value={dateString}
        />

        <div className="overflow-x-auto rounded-xl border bg-white">

          <table className="w-full text-left text-sm">

            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Roll Number</th>
                <th className="p-4">Student Name</th>
                <th className="p-4">Attendance</th>
              </tr>
            </thead>

            <tbody>

              {students.map((student) => (
                <tr key={student.id} className="border-t">

                  <td className="p-4">
                    {student.rollNumber}
                  </td>

                  <td className="p-4">
                    {student.user.firstName}{" "}
                    {student.user.lastName}
                  </td>

                  <td className="p-4">
                    <select
                      name={`attendance_${student.id}`}
                      defaultValue={
                        student.attendance[0]?.status ?? ""
                      }
                      required
                      className="rounded-lg border p-2"
                    >
                      <option value="" disabled>
                        Select Status
                      </option>

                      <option value="PRESENT">
                        Present
                      </option>

                      <option value="ABSENT">
                        Absent
                      </option>

                      <option value="LATE">
                        Late
                      </option>
                    </select>
                  </td>

                </tr>
              ))}

              {students.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="p-8 text-center text-gray-500"
                  >
                    No students enrolled in this class.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <button
          type="submit"
          disabled={students.length === 0}
          className="mt-6 rounded-lg bg-blue-600
            px-6 py-3 text-white disabled:opacity-50"
        >
          Save Attendance
        </button>

      </form>

    </div>
  );
}
