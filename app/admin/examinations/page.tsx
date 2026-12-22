
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

import {
  createExam,
  publishResults,
} from "@/lib/actions/exam.actions";

export default async function ExaminationsPage() {
  await requireRole("ADMIN");

  const [subjects, exams] = await Promise.all([
    prisma.subject.findMany({
      include: { class: true },
    }),

    prisma.exam.findMany({
      include: {
        subject: {
          include: { class: true },
        },
        _count: {
          select: { results: true },
        },
      },
      orderBy: { examDate: "desc" },
    }),
  ]);

  const inputStyle = "rounded-lg border bg-white p-3";

  return (
    <div className="p-8 text-gray-900">

      <h1 className="mb-8 text-3xl font-bold">
        Examination Management
      </h1>

      <form
        action={createExam}
        className="mb-8 grid gap-4 rounded-xl
          border bg-white p-6 md:grid-cols-2"
      >
        <input
          name="name"
          placeholder="Exam name"
          required
          maxLength={100}
          className={inputStyle}
        />

        <select
          name="subjectId"
          required
          defaultValue=""
          className={inputStyle}
        >
          <option value="" disabled>
            Select Subject
          </option>

          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name} — {subject.class.name}
            </option>
          ))}
        </select>

        <div>
          <label className="text-sm">Exam Date</label>
          <input
            name="examDate"
            type="date"
            required
            className={`${inputStyle} w-full`}
          />
        </div>

        <input
          name="totalMarks"
          type="number"
          placeholder="Total Marks"
          min={1}
          max={1000}
          required
          className={inputStyle}
        />

        <input
          name="passingMarks"
          type="number"
          placeholder="Passing Marks"
          min={1}
          required
          className={inputStyle}
        />

        <button
          type="submit"
          disabled={subjects.length === 0}
          className="rounded-lg bg-blue-600 p-3
            text-white disabled:opacity-50"
        >
          Create Exam
        </button>

      </form>

      <div className="overflow-x-auto rounded-xl border bg-white">

        <table className="w-full text-left text-sm">

          <thead className="bg-gray-100">
            <tr>
              {[
                "Exam",
                "Subject",
                "Date",
                "Marks",
                "Results Entered",
                "Status",
              ].map((heading) => (
                <th key={heading} className="p-4">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {exams.map((exam) => (
              <tr key={exam.id} className="border-t">

                <td className="p-4">{exam.name}</td>

                <td className="p-4">
                  {exam.subject.name}
                  <p className="text-xs text-gray-500">
                    {exam.subject.class.name}
                  </p>
                </td>

                <td className="p-4">
                  {exam.examDate.toISOString().slice(0, 10)}
                </td>

                <td className="p-4">{exam.totalMarks}</td>

                <td className="p-4">
                  {exam._count.results}
                </td>

                <td className="p-4">
                  {exam.isPublished ? (
                    <span className="text-green-600">
                      Published
                    </span>
                  ) : (
                    <form action={publishResults}>
                      <input
                        type="hidden"
                        name="examId"
                        value={exam.id}
                      />

                      <button
                        type="submit"
                        disabled={exam._count.results === 0}
                        className="rounded-lg bg-green-600
                          px-4 py-2 text-white
                          disabled:opacity-50"
                      >
                        Publish
                      </button>
                    </form>
                  )}
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
}
