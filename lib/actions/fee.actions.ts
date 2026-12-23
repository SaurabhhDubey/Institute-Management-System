
"use server";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import {
  parseAttendanceDate,
} from "@/lib/utils/attendance-date";

export async function createFee(formData: FormData) {
  await requireRole("ADMIN");

  const studentId = String(formData.get("studentId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const rawAmount = String(formData.get("amount") ?? "").trim();

  const dueDate = parseAttendanceDate(
    String(formData.get("dueDate") ?? "")
  );

  if (
    !studentId ||
    !title ||
    title.length > 150 ||
    !dueDate ||
    !/^\d{1,7}(\.\d{1,2})?$/.test(rawAmount)
  ) {
    throw new Error("Invalid fee details.");
  }

  const amount = Math.round(Number(rawAmount) * 100);

  if (amount <= 0 || amount > 100000000) {
    throw new Error("Invalid fee amount.");
  }

  const student = await prisma.student.findFirst({
    where: {
      id: studentId,
      status: "APPROVED",
    },
  });

  if (!student) {
    throw new Error("Approved student not found.");
  }

  await prisma.fee.create({
    data: {
      studentId,
      title,
      amount,
      dueDate,
    },
  });

  revalidatePath("/admin/fees");
  revalidatePath("/student/fees");
}

export async function markFeePaid(formData: FormData) {
  await requireRole("ADMIN");

  const feeId = String(formData.get("feeId") ?? "");

  if (!feeId) {
    throw new Error("Fee ID is required.");
  }

  const result = await prisma.fee.updateMany({
    where: {
      id: feeId,
      status: "UNPAID",
    },
    data: {
      status: "PAID",
      paidAt: new Date(),
    },
  });

  if (result.count === 0) {
    throw new Error("Fee not found or already paid.");
  }

  revalidatePath("/admin/fees");
  revalidatePath("/student/fees");
}
