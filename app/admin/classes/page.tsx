
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createClass } from "@/lib/actions/academic.actions";

export default async function ClassesPage() {
  await requireRole("ADMIN");

  const classes = await prisma.class.findMany({
    include: {
      _count: {
        select: {
          students: true,
          subjects: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return (
    <div className="p-8">

      <h1 className="mb-2 text-3xl font-bold text-gray-900">
        Class Management
      </h1>

      <p className="mb-8 text-gray-500">
        Create and manage institute classes.
      </p>

      <form
        action={createClass}
        className="mb-8 flex flex-wrap gap-4
          rounded-xl border bg-white p-6"
      >
        <input
          name="name"
          placeholder="Class name, e.g. MCA Semester 1"
          required
          maxLength={100}
          className="min-w-0 flex-1 rounded-lg
            border p-3 text-gray-900"
        />

        <button
          type="submit"
          className="rounded-lg bg-blue-600
            px-6 py-3 text-white hover:bg-blue-700"
        >
          Add Class
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-white">

        <table className="w-full text-left text-sm text-gray-700">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-4">Class Name</th>
              <th className="p-4">Students</th>
              <th className="p-4">Subjects</th>
            </tr>
          </thead>

          <tbody>
            {classes.map((item) => (
              <tr key={item.id} className="border-t">

                <td className="p-4 font-medium">
                  {item.name}
                </td>

                <td className="p-4">
                  {item._count.students}
                </td>

                <td className="p-4">
                  {item._count.subjects}
                </td>

              </tr>
            ))}

            {classes.length === 0 && (
              <tr>
                <td colSpan={3}
                  className="p-8 text-center text-gray-500">
                  No classes created yet.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}
