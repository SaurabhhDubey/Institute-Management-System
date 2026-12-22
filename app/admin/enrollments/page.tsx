
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import {
  assignStudentClass,
} from "@/lib/actions/academic.actions";

export default async function EnrollmentsPage() {
  await requireRole("ADMIN");

  const [students, classes] = await Promise.all([
    prisma.student.findMany({
      where: { status: "APPROVED" },
      include: {
        user: true,
        assignedClass: true,
      },
      orderBy: {
        user: { firstName: "asc" },
      },
    }),

    prisma.class.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="p-8 text-gray-900">
      <h1 className="mb-2 text-3xl font-bold">
        Student Enrollment
      </h1>

      <p className="mb-8 text-gray-500">
        Assign approved students to institute classes.
      </p>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-4">Student</th>
              <th className="p-4">Roll Number</th>
              <th className="p-4">Requested Class</th>
              <th className="p-4">Assigned Class</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-t">

                <td className="p-4">
                  {student.user.firstName}{" "}
                  {student.user.lastName}
                </td>

                <td className="p-4">
                  {student.rollNumber}
                </td>

                <td className="p-4">
                  {student.class}
                </td>

                <td className="p-4">
                  {student.assignedClass?.name ??
                    "Not assigned"}
                </td>

                <td className="p-4">
                  {student.classId ? (
                    <span className="text-green-600">
                      Enrolled
                    </span>
                  ) : (
                    <form
                      action={assignStudentClass}
                      className="flex gap-2"
                    >
                      <input
                        type="hidden"
                        name="studentId"
                        value={student.id}
                      />

                      <select
                        name="classId"
                        required
                        defaultValue=""
                        className="rounded-lg border p-2"
                      >
                        <option value="" disabled>
                          Select Class
                        </option>

                        {classes.map((item) => (
                          <option
                            key={item.id}
                            value={item.id}
                          >
                            {item.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="submit"
                        disabled={classes.length === 0}
                        className="rounded-lg bg-blue-600
                          px-4 py-2 text-white
                          disabled:opacity-50"
                      >
                        Assign
                      </button>
                    </form>
                  )}
                </td>

              </tr>
            ))}

            {students.length === 0 && (
              <tr>
                <td colSpan={5}
                  className="p-8 text-center text-gray-500">
                  No approved students found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>
  );
}
