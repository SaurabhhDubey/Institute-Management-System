
import {
  getStudentAcademics,
} from "@/lib/services/student-academic.service";

import { BookOpen } from "lucide-react";

export default async function StudentSubjectsPage() {
  const { subjects } = await getStudentAcademics();

  return (
    <div className="p-8 text-gray-900">

      <h1 className="mb-8 text-3xl font-bold">
        My Subjects
      </h1>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        {subjects.map((subject) => (
          <div
            key={subject.id}
            className="rounded-xl border bg-white p-6"
          >
            <BookOpen
              size={30}
              className="mb-4 text-blue-600"
            />

            <h2 className="text-xl font-bold">
              {subject.name}
            </h2>

            <p className="text-gray-500">
              {subject.code}
            </p>

            <p className="mt-4">
              Class: {subject.class.name}
            </p>

            <p className="mt-2">
              Teacher: {subject.teacher
                ? `${subject.teacher.user.firstName} ${subject.teacher.user.lastName}`
                : "Not assigned"}
            </p>
          </div>
        ))}

      </div>

      {subjects.length === 0 && (
        <p className="text-gray-500">
          No subjects available. Contact your administrator.
        </p>
      )}

    </div>
  );
}
