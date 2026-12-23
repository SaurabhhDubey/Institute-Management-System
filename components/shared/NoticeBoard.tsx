
import "server-only";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { Megaphone } from "lucide-react";

export default async function NoticeBoard({
  role,
}: {
  role: "TEACHER" | "STUDENT";
}) {
  await requireRole(role);

  const notices = await prisma.notice.findMany({
    where: {
      audience: {
        in: ["ALL", role],
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="p-8 text-gray-900">
      <h1 className="mb-8 text-3xl font-bold">
        Notices & Announcements
      </h1>

      <div className="space-y-4">
        {notices.map((notice) => (
          <div
            key={notice.id}
            className="rounded-xl border bg-white p-6"
          >
            <div className="flex items-center gap-3">
              <Megaphone className="text-blue-600" />

              <h2 className="text-xl font-bold">
                {notice.title}
              </h2>
            </div>

            <p className="mt-4 whitespace-pre-wrap">
              {notice.content}
            </p>

            <p className="mt-4 text-sm text-gray-500">
              {notice.createdAt.toLocaleDateString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}
            </p>
          </div>
        ))}

        {notices.length === 0 && (
          <p>No announcements available.</p>
        )}
      </div>
    </div>
  );
}
