
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils/currency";
import { getTodayDate } from "@/lib/utils/attendance-date";

export default async function StudentFeesPage() {
  const user = await requireRole("STUDENT");

  const fees = await prisma.fee.findMany({
    where: {
      studentId: user.student!.id,
    },
    orderBy: { dueDate: "asc" },
  });

  const total = fees.reduce(
    (sum, fee) => sum + fee.amount, 0
  );

  const paid = fees
    .filter((fee) => fee.status === "PAID")
    .reduce((sum, fee) => sum + fee.amount, 0);

  const stats = [
    { title: "Total Fees", value: total },
    { title: "Paid Amount", value: paid },
    { title: "Outstanding", value: total - paid },
  ];

  return (
    <div className="p-8 text-gray-900">
      <h1 className="mb-8 text-3xl font-bold">
        My Fees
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

      <div className="space-y-4">
        {fees.map((fee) => {
          const dueDate = fee.dueDate.toISOString().slice(0, 10);

          const overdue =
            fee.status === "UNPAID" &&
            dueDate < getTodayDate();

          return (
            <div
              key={fee.id}
              className="rounded-xl border bg-white p-6"
            >
              <div className="flex justify-between">
                <h2 className="text-xl font-bold">
                  {fee.title}
                </h2>

                <span className={
                  fee.status === "PAID"
                    ? "text-green-600"
                    : "text-red-600"
                }>
                  {overdue ? "OVERDUE" : fee.status}
                </span>
              </div>

              <p className="mt-3 text-2xl font-bold">
                {formatCurrency(fee.amount)}
              </p>

              <p className="mt-2 text-gray-500">
                Due Date: {dueDate}
              </p>

              {fee.paidAt && (
                <p className="mt-2 text-green-600">
                  Payment recorded on{" "}
                  {fee.paidAt.toLocaleDateString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}
                </p>
              )}
            </div>
          );
        })}

        {fees.length === 0 && (
          <p>No fee records available.</p>
        )}
      </div>
    </div>
  );
}
