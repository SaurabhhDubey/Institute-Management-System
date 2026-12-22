
"use server";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";

import {
  getTodayDate,
  parseAttendanceDate,
} from "@/lib/utils/attendance-date";

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";

export async function saveAttendance(formData: FormData) {
  const user = await requireRole("TEACHER");
  const teacherId = user.teacher!.id;

  const subjectId = String(
    formData.get("subjectId") ?? ""
  );

  const dateString = String(
    formData.get("date") ?? ""
  );

  const date = parseAttendanceDate(dateString);

  if (!subjectId || !date || dateString > getTodayDate()) {
    throw new Error("Invalid subject or attendance date.");
  }

  await prisma.$transaction(async (tx) => {
    const subject = await tx.subject.findFirst({
      where: {
        id: subjectId,
        teacherId,
      },
    });

    if (!subject) {
      throw new Error("Access denied.");
    }

    const students = await tx.student.findMany({
      where: {
        classId: subject.classId,
        status: "APPROVED",
      },
      select: {
        id: true,
      },
    });

    if (students.length === 0) {
      throw new Error("No enrolled students found.");
    }

    const records = students.map((student) => {
      const status = formData.get(
        `attendance_${student.id}`
      );

      if (
        status !== "PRESENT" &&
        status !== "ABSENT" &&
        status !== "LATE"
      ) {
        throw new Error("Invalid or missing attendance.");
      }

      return {
        studentId: student.id,
        status: status as AttendanceStatus,
      };
    });

    for (const record of records) {
      await tx.attendance.upsert({
        where: {
          studentId_subjectId_date: {
            studentId: record.studentId,
            subjectId,
            date,
          },
        },

        update: {
          status: record.status,
          teacherId,
        },

        create: {
          studentId: record.studentId,
          subjectId,
          teacherId,
          date,
          status: record.status,
        },
      });
    }
  });

  revalidatePath(
    `/teacher/subjects/${subjectId}/attendance`
  );

  revalidatePath("/student/dashboard");
}
