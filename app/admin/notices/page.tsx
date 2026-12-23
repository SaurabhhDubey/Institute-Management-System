
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import {
  createNotice,
  deleteNotice,
} from "@/lib/actions/notice.actions";

export default async function AdminNoticesPage() {
  await requireRole("ADMIN");

  const notices = await prisma.notice.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-8 text-gray-900">
      <h1 className="mb-8 text-3xl font-bold">
        Notice Management
      </h1>

      <form
        action={createNotice}
        className="mb-8 flex flex-col gap-4 rounded-xl
          border bg-white p-6"
      >
        <input
          name="title"
          placeholder="Notice Title"
          maxLength={150}
          required
          className="rounded-lg border p-3"
        />

        <textarea
          name="content"
          placeholder="Write your announcement..."
          rows={5}
          maxLength={5000}
          required
          className="rounded-lg border p-3"
        />

        <select
          name="audience"
          defaultValue="ALL"
          className="rounded-lg border p-3"
        >
          <option value="ALL">Everyone</option>
          <option value="TEACHER">Teachers Only</option>
          <option value="STUDENT">Students Only</option>
        </select>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 p-3 text-white"
        >
          Publish Notice
        </button>
      </form>

      <div className="space-y-4">
        {notices.map((notice) => (
          <div
            key={notice.id}
            className="rounded-xl border bg-white p-6"
          >
            <div className="flex justify-between gap-4">
              <h2 className="text-xl font-bold">
                {notice.title}
              </h2>

              <span className="text-sm text-blue-600">
                {notice.audience}
              </span>
            </div>

            <p className="mt-3 whitespace-pre-wrap">
              {notice.content}
            </p>

            <p className="mt-4 text-sm text-gray-500">
              {notice.createdAt.toLocaleDateString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}
            </p>

            <form action={deleteNotice} className="mt-4">
              <input
                type="hidden"
                name="noticeId"
                value={notice.id}
              />

              <button
                type="submit"
                className="rounded-lg bg-red-600
                  px-4 py-2 text-white"
              >
                Delete
              </button>
            </form>
          </div>
        ))}

        {notices.length === 0 && (
          <p>No notices published yet.</p>
        )}
      </div>
    </div>
  );
}
