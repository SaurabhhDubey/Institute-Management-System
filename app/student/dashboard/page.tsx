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
    <div className="p-4 text-gray-900 sm:p-6 lg:p-8">

      <h1 className="break-words text-2xl font-bold md:text-3xl">
        Welcome, {user.firstName}!
      </h1>

      <p className="mb-6 mt-2 text-sm text-gray-500 md:mb-8 md:text-base">
        Your academic dashboard
      </p>

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 2xl:grid-cols-4 lg:gap-5">

        {cards.map((card) => (
          <div
            key={card.title}
            className="min-w-0 rounded-xl border bg-white p-4 shadow-sm md:p-6"
          >
            <p className="text-sm text-gray-500">
              {card.title}
            </p>

            <h2 className="mt-3 break-words text-2xl font-bold md:text-3xl">
              {card.value}
            </h2>
          </div>
        ))}

      </div>

      {/* Student Profile */}

      <div className="mt-6 rounded-xl border bg-white p-4 md:mt-8 md:p-6">

        <h2 className="mb-4 text-lg font-semibold md:text-xl">
          Student Profile
        </h2>

        <div className="grid grid-cols-1 gap-4 break-words sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">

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

      {/* Navigation Buttons */}

      <div className="mt-6 flex flex-wrap gap-3 md:mt-8 md:gap-4">

        <Link
          href="/student/attendance"
          className="w-full rounded-lg bg-blue-600 px-5 py-3 text-center text-white sm:w-auto"
        >
          View Attendance
        </Link>

        <Link
          href="/student/results"
          className="w-full rounded-lg bg-green-600 px-5 py-3 text-center text-white sm:w-auto"
        >
          View Results
        </Link>

      </div>

    </div>
  );
}