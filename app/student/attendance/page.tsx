
import {
  getStudentAcademics,
} from "@/lib/services/student-academic.service";

export default async function StudentAttendancePage() {
  const { subjects, attendance, stats } =
    await getStudentAcademics();

  const reports = subjects.map((subject) => {
    const records = attendance.filter(
      (item) => item.subjectId === subject.id
    );

    const present = records.filter(
      (item) => item.status === "PRESENT"
    ).length;

    const absent = records.filter(
      (item) => item.status === "ABSENT"
    ).length;

    const late = records.filter(
      (item) => item.status === "LATE"
    ).length;

    const total = records.length;

    const percentage = total > 0
      ? Number((((present + late) / total) * 100).toFixed(2))
      : null;

    return {
      id: subject.id,
      name: subject.name,
      total,
      present,
      absent,
      late,
      percentage,
    };
  });

  return (
    <div className="p-8 text-gray-900">

      <h1 className="mb-6 text-3xl font-bold">
        My Attendance
      </h1>

      <div className="mb-8 rounded-xl border bg-white p-6">
        <p className="text-gray-500">
          Overall Attendance
        </p>

        <h2 className="mt-2 text-4xl font-bold">
          {stats.percentage === null
            ? "N/A"
            : `${stats.percentage}%`}
        </h2>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">

        <table className="w-full text-left text-sm">

          <thead className="bg-gray-100">
            <tr>
              {[
                "Subject",
                "Total",
                "Present",
                "Absent",
                "Late",
                "Percentage",
              ].map((heading) => (
                <th key={heading} className="p-4">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {reports.map((item) => (
              <tr key={item.id} className="border-t">

                <td className="p-4">{item.name}</td>
                <td className="p-4">{item.total}</td>
                <td className="p-4">{item.present}</td>
                <td className="p-4">{item.absent}</td>
                <td className="p-4">{item.late}</td>

                <td className={`p-4 font-bold ${
                  item.percentage === null
                    ? "text-gray-500"
                    : item.percentage >= 75
                      ? "text-green-600"
                      : "text-red-600"
                }`}>
                  {item.percentage === null
                    ? "N/A"
                    : `${item.percentage}%`}
                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
}
