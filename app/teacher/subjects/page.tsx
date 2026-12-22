
import Link from "next/link";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { BookOpen, Users, ClipboardCheck } from "lucide-react";

export default async function TeacherSubjectsPage() {
  const user = await requireRole("TEACHER");

  const subjects = await prisma.subject.findMany({
    where: {
      teacherId: user.teacher!.id,
    },
    include: {
      class: {
        include: {
          _count: {
            select: {
              students: {
                where: { status: "APPROVED" },
              },
            },
          },
        },
      },
    },
  });

  return (
    <div className="p-8 text-gray-900">

      <h1 className="mb-2 text-3xl font-bold">
        My Subjects
      </h1>

      <p className="mb-8 text-gray-500">
        Manage your assigned subjects and attendance.
      </p>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        {subjects.map((subject) => (
          <div
            key={subject.id}
            className="rounded-xl border bg-white p-6 shadow-sm"
          >
            <BookOpen
              className="mb-4 text-blue-600"
              size={30}
            />

            <h2 className="text-xl font-bold">
              {subject.name}
            </h2>

            <p className="text-sm text-gray-500">
              {subject.code}
            </p>

            <p className="mt-3">
              {subject.class.name}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <Users size={18} />

              {subject.class._count.students} Students
            </div>

            <Link
              href={`/teacher/subjects/${subject.id}/attendance`}
              className="mt-6 flex items-center justify-center
                gap-2 rounded-lg bg-blue-600 p-3 text-white"
            >
              <ClipboardCheck size={18} />
              Manage Attendance
            </Link>
            
            <Link
  href={`/teacher/subjects/${subject.id}/exams`}
  className="mt-3 block rounded-lg bg-purple-600
    p-3 text-center text-white"
>
  Manage Examinations
</Link>

          </div>
        ))}

      </div>

      {subjects.length === 0 && (
        <p className="rounded-xl border bg-white p-8
          text-center text-gray-500">
          No subjects have been assigned to you.
        </p>
      )}

    </div>
  );
}
