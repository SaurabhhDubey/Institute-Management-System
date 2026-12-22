
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createSubject } from "@/lib/actions/academic.actions";

export default async function SubjectsPage() {
  await requireRole("ADMIN");

  const [classes, teachers, subjects] = await Promise.all([

    prisma.class.findMany({
      orderBy: { name: "asc" },
    }),

    prisma.teacher.findMany({
      where: { status: "APPROVED" },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    }),

    prisma.subject.findMany({
      include: {
        class: true,
        teacher: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),

  ]);

  const inputStyle =
    "rounded-lg border p-3 text-gray-900 bg-white";

  return (
    <div className="p-8">

      <h1 className="mb-2 text-3xl font-bold text-gray-900">
        Subject Management
      </h1>

      <p className="mb-8 text-gray-500">
        Create subjects and assign teachers.
      </p>

      <form
        action={createSubject}
        className="mb-8 grid grid-cols-1 gap-4
          rounded-xl border bg-white p-6 md:grid-cols-2"
      >

        <input
          name="name"
          placeholder="Subject Name"
          required
          maxLength={100}
          className={inputStyle}
        />

        <input
          name="code"
          placeholder="Subject Code"
          required
          maxLength={30}
          className={inputStyle}
        />

        <select
          name="classId"
          required
          defaultValue=""
          className={inputStyle}
        >
          <option value="" disabled>Select Class</option>

          {classes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          name="teacherId"
          defaultValue=""
          className={inputStyle}
        >
          <option value="">Select Teacher (Optional)</option>

          {teachers.map((teacher) => (
            <option key={teacher.id} value={teacher.id}>
              {teacher.user.firstName}{" "}
              {teacher.user.lastName}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={classes.length === 0}
          className="rounded-lg bg-blue-600 p-3
            text-white disabled:opacity-50 md:col-span-2"
        >
          Add Subject
        </button>

      </form>

      {classes.length === 0 && (
        <p className="mb-4 text-orange-600">
          Create a class before adding subjects.
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border bg-white">

        <table className="w-full text-left text-sm text-gray-700">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Subject</th>
              <th className="p-4">Class</th>
              <th className="p-4">Assigned Teacher</th>
            </tr>
          </thead>

          <tbody>

            {subjects.map((subject) => (
              <tr key={subject.id} className="border-t">

                <td className="p-4">{subject.code}</td>

                <td className="p-4 font-medium">
                  {subject.name}
                </td>

                <td className="p-4">
                  {subject.class.name}
                </td>

                <td className="p-4">
                  {subject.teacher
                    ? `${subject.teacher.user.firstName} ${subject.teacher.user.lastName}`
                    : "Not assigned"}
                </td>

              </tr>
            ))}

            {subjects.length === 0 && (
              <tr>
                <td colSpan={4}
                  className="p-8 text-center text-gray-500">
                  No subjects created yet.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}
