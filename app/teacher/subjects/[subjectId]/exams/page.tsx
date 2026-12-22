
import Link from "next/link";
import { notFound } from "next/navigation";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export default async function TeacherExamsPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const user = await requireRole("TEACHER");
  const { subjectId } = await params;

  const subject = await prisma.subject.findFirst({
    where: {
      id: subjectId,
      teacherId: user.teacher!.id,
    },
    include: {
      exams: {
        orderBy: { examDate: "desc" },
      },
    },
  });

  if (!subject) {
    notFound();
  }

  return (
    <div className="p-8 text-gray-900">

      <Link
        href="/teacher/subjects"
        className="text-blue-600"
      >
        Back to My Subjects
      </Link>

      <h1 className="mb-8 mt-4 text-3xl font-bold">
        {subject.name} — Examinations
      </h1>

      <div className="grid gap-5 md:grid-cols-2">

        {subject.exams.map((exam) => (
          <div
            key={exam.id}
            className="rounded-xl border bg-white p-6"
          >
            <h2 className="text-xl font-bold">
              {exam.name}
            </h2>

            <p className="mt-2">
              Total Marks: {exam.totalMarks}
            </p>

            <p>Passing Marks: {exam.passingMarks}</p>

            <p>
              Date: {exam.examDate.toISOString().slice(0, 10)}
            </p>

            <Link
              href={`/teacher/subjects/${subjectId}/exams/${exam.id}`}
              className="mt-4 block rounded-lg bg-blue-600
                p-3 text-center text-white"
            >
              {exam.isPublished
                ? "View Marks"
                : "Enter Marks"}
            </Link>
          </div>
        ))}

      </div>

      {subject.exams.length === 0 && (
        <p>No examinations created yet.</p>
      )}

    </div>
  );
}
