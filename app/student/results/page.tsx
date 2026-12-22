
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export default async function StudentResultsPage() {
  const user = await requireRole("STUDENT");

  const results = await prisma.result.findMany({
    where: {
      studentId: user.student!.id,
      exam: {
        isPublished: true,
      },
    },
    include: {
      exam: {
        include: {
          subject: true,
        },
      },
    },
    orderBy: {
      exam: {
        examDate: "desc",
      },
    },
  });

  return (
    <div className="p-8 text-gray-900">

      <h1 className="mb-8 text-3xl font-bold">
        My Examination Results
      </h1>

      <div className="overflow-x-auto rounded-xl border bg-white">

        <table className="w-full text-left text-sm">

          <thead className="bg-gray-100">
            <tr>
              {[
                "Exam",
                "Subject",
                "Obtained",
                "Total",
                "Percentage",
                "Result",
              ].map((heading) => (
                <th key={heading} className="p-4">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {results.map((result) => {
              const passed =
                result.marksObtained >= result.exam.passingMarks;

              const percentage = (
                (result.marksObtained / result.exam.totalMarks) * 100
              ).toFixed(2);

              return (
                <tr key={result.id} className="border-t">

                  <td className="p-4">
                    {result.exam.name}
                  </td>

                  <td className="p-4">
                    {result.exam.subject.name}
                  </td>

                  <td className="p-4">
                    {result.marksObtained}
                  </td>

                  <td className="p-4">
                    {result.exam.totalMarks}
                  </td>

                  <td className="p-4">
                    {percentage}%
                  </td>

                  <td className={`p-4 font-semibold ${
                    passed
                      ? "text-green-600"
                      : "text-red-600"
                  }`}>
                    {passed ? "PASS" : "FAIL"}
                  </td>

                </tr>
              );
            })}

            {results.length === 0 && (
              <tr>
                <td colSpan={6}
                  className="p-8 text-center text-gray-500">
                  No published results available.
                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>

    </div>
  );
}
