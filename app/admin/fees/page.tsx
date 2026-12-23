
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils/currency";
import {
  createFee,
  markFeePaid,
} from "@/lib/actions/fee.actions";

export default async function AdminFeesPage() {
  await requireRole("ADMIN");

  const [students, fees] = await Promise.all([
    prisma.student.findMany({
      where: { status: "APPROVED" },
      include: { user: true },
    }),

    prisma.fee.findMany({
      include: {
        student: {
          include: { user: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const total = fees.reduce(
    (sum, fee) => sum + fee.amount, 0
  );

  const collected = fees
    .filter((fee) => fee.status === "PAID")
    .reduce((sum, fee) => sum + fee.amount, 0);

  const stats = [
    { title: "Total Fees", value: total },
    { title: "Collected", value: collected },
    { title: "Outstanding", value: total - collected },
  ];

  const inputStyle = "rounded-lg border bg-white p-3";

  return (
    <div className="p-8 text-gray-900">
      <h1 className="mb-8 text-3xl font-bold">
        Fees Management
      </h1>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        {stats.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border bg-white p-6"
          >
            <p className="text-gray-500">{item.title}</p>

            <h2 className="mt-2 text-2xl font-bold">
              {formatCurrency(item.value)}
            </h2>
          </div>
        ))}
      </div>

      <form
        action={createFee}
        className="mb-8 grid gap-4 rounded-xl
          border bg-white p-6 md:grid-cols-2"
      >
        <select
          name="studentId"
          required
          defaultValue=""
          className={inputStyle}
        >
          <option value="" disabled>Select Student</option>

          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.user.firstName}{" "}
              {student.user.lastName} — {student.rollNumber}
            </option>
          ))}
        </select>

        <input
          name="title"
          placeholder="Fee title, e.g. Semester Fee"
          maxLength={150}
          required
          className={inputStyle}
        />

        <input
          name="amount"
          type="number"
          placeholder="Amount in INR"
          min="0.01"
          max="1000000"
          step="0.01"
          required
          className={inputStyle}
        />

        <input
          name="dueDate"
          type="date"
          required
          aria-label="Due date"
          className={inputStyle}
        />

        <button
          type="submit"
          disabled={students.length === 0}
          className="rounded-lg bg-blue-600 p-3
            text-white disabled:opacity-50 md:col-span-2"
        >
          Create Fee Record
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              {[
                "Student",
                "Fee",
                "Amount",
                "Due Date",
                "Status",
                "Action",
              ].map((heading) => (
                <th key={heading} className="p-4">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {fees.map((fee) => (
              <tr key={fee.id} className="border-t">
                <td className="p-4">
                  {fee.student.user.firstName}{" "}
                  {fee.student.user.lastName}
                </td>

                <td className="p-4">{fee.title}</td>

                <td className="p-4">
                  {formatCurrency(fee.amount)}
                </td>

                <td className="p-4">
                  {fee.dueDate.toISOString().slice(0, 10)}
                </td>

                <td className={`p-4 font-semibold ${
                  fee.status === "PAID"
                    ? "text-green-600"
                    : "text-red-600"
                }`}>
                  {fee.status}
                </td>

                <td className="p-4">
                  {fee.status === "UNPAID" ? (
                    <form action={markFeePaid}>
                      <input
                        type="hidden"
                        name="feeId"
                        value={fee.id}
                      />

                      <button
                        type="submit"
                        className="rounded-lg bg-green-600
                          px-4 py-2 text-white"
                      >
                        Mark Paid
                      </button>
                    </form>
                  ) : (
                    <span>Completed</span>
                  )}
                </td>
              </tr>
            ))}

            {fees.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center">
                  No fee records available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
