
"use server";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";

function refreshNotices() {
  revalidatePath("/admin/notices");
  revalidatePath("/teacher/notices");
  revalidatePath("/student/notices");
}

export async function createNotice(formData: FormData) {
  const user = await requireRole("ADMIN");

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const audience = formData.get("audience");

  if (
    !title ||
    !content ||
    title.length > 150 ||
    content.length > 5000
  ) {
    throw new Error("Invalid notice details.");
  }

  if (
    audience !== "ALL" &&
    audience !== "TEACHER" &&
    audience !== "STUDENT"
  ) {
    throw new Error("Invalid audience.");
  }

  await prisma.notice.create({
    data: {
      title,
      content,
      audience,
      authorId: user.id,
    },
  });

  refreshNotices();
}

export async function deleteNotice(formData: FormData) {
  await requireRole("ADMIN");

  const id = String(formData.get("noticeId") ?? "");

  if (!id) {
    throw new Error("Notice ID is required.");
  }

  await prisma.notice.deleteMany({
    where: { id },
  });

  refreshNotices();
}
