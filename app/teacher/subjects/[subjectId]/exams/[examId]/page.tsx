
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { notFound } from "next/navigation";
import { saveMarks } from "@/lib/actions/exam.actions";
import { getTodayDate } from "@/lib/utils/attendance-date";

export default async function EnterMarksPage({
  params,
}: {
  params: Promise<{
    subjectId: string;
    examId: string;
  }>;
}) {
  const user = await requireRole("TEACHER");
  const { subjectId, examId } = await params;

  const exam = await prisma.exam.findFirst({
    where: {
      id: examId,
      subjectId,
      subject: {
        teacherId: user.teacher!.id,
      },
    },
    include: {
      subject: {
        include: {
          class: {
            include: {
              students: {
                where: { status: "APPROVED" },
                include: {
                  user: true,
                  results: {
                    where: { examId },
                  },
                },
                orderBy: { rollNumber: "asc" },
              },
            },
          },
        },
      },
    },
  });

  if (!exam) {
    notFound();
  }

  const students = exam.subject.class.students;

  const locked =
    exam.isPublished ||
    exam.examDate.toISOString().slice(0, 10) > getTodayDate();

  return (
    <div className="p-8 text-gray-900">

      <h1 className="text-3xl font-bold">
        {exam.name}
      </h1>

      <p className="mb-6 text-gray-500">
        {exam.subject.name} — Maximum Marks: {exam.totalMarks}
      </p>

      {locked && (
        <p className="mb-4 text-orange-600">
          {exam.isPublished
            ? "Results published. Editing is disabled."
            : "Marks can be entered on or after the exam date."}
        </p>
      )}

      <form action={saveMarks}>

        <input
          type="hidden"
          name="examId"
          value={exam.id}
        />

        <div className="overflow-x-auto rounded-xl border bg-white">

          <table className="w-full text-left text-sm">

            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Roll Number</th>
                <th className="p-4">Student Name</th>
                <th className="p-4">Marks Obtained</th>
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
                    <input
                      name={`marks_${student.id}`}
                      type="number"
                      min={0}
                      max={exam.totalMarks}
                      step={1}
                      defaultValue={
                        student.results[0]?.marksObtained ?? ""
                      }
                      disabled={locked}
                      required
                      className="w-28 rounded-lg border p-2"
                    />
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

        <button
          type="submit"
          disabled={locked || students.length === 0}
          className="mt-6 rounded-lg bg-blue-600
            px-6 py-3 text-white disabled:opacity-50"
        >
          Save Marks
        </button>

      </form>

    </div>
  );
}
