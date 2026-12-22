
import Link from "next/link";
import {
  getStudentAcademics,
} from "@/lib/services/student-academic.service";

export default async function StudentDashboard() {
  const {
    user,
    student,
    subjects,
    assignedClass,
    stats,
  } = await getStudentAcademics();

  const cards = [
    {
      title: "Total Subjects",
      value: subjects.length,
    },
    {
      title: "Attendance Records",
      value: stats.total,
    },
    {
      title: "Present / Late",
      value: stats.present + stats.late,
    },
    {
      title: "Attendance",
      value: stats.percentage === null
        ? "N/A"
        : `${stats.percentage}%`,
    },
  ];

  return (
    <div className="p-8 text-gray-900">

      <h1 className="text-3xl font-bold">
        Welcome, {user.firstName}!
      </h1>

      <p className="mb-8 mt-2 text-gray-500">
        Your academic dashboard
      </p>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border bg-white p-6 shadow-sm"
          >
            <p className="text-sm text-gray-500">
              {card.title}
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              {card.value}
            </h2>
          </div>
        ))}

      </div>

      <div className="mt-8 rounded-xl border bg-white p-6">

        <h2 className="mb-4 text-xl font-semibold">
          Student Profile
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <p>Name: {user.firstName} {user.lastName}</p>
          <p>Email: {user.email}</p>
          <p>Roll Number: {student.rollNumber}</p>
          <p>Phone: {user.phone ?? "Not provided"}</p>
          <p>
            Class: {assignedClass?.name ?? "Not assigned"}
          </p>
          <p>Status: {student.status}</p>
        </div>

      </div>

      <div className="mt-8 flex flex-wrap gap-4">

        <Link
          href="/student/attendance"
          className="rounded-lg bg-blue-600 px-5 py-3 text-white"
        >
          View Attendance
        </Link>

        <Link
          href="/student/results"
          className="rounded-lg bg-green-600 px-5 py-3 text-white"
        >
          View Results
        </Link>

      </div>

    </div>
  );
}
