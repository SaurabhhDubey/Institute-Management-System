
"use server";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";

import {
  parseAttendanceDate,
  getTodayDate,
} from "@/lib/utils/attendance-date";

export async function createExam(formData: FormData) {
  await requireRole("ADMIN");

  const name = String(formData.get("name") ?? "").trim();
  const subjectId = String(formData.get("subjectId") ?? "");

  const examDate = parseAttendanceDate(
    String(formData.get("examDate") ?? "")
  );

  const totalMarks = Number(formData.get("totalMarks"));
  const passingMarks = Number(formData.get("passingMarks"));

  if (
    !name ||
    name.length > 100 ||
    !subjectId ||
    !examDate ||
    !formData.get("totalMarks") ||
    !formData.get("passingMarks") ||
    !Number.isInteger(totalMarks) ||
    !Number.isInteger(passingMarks) ||
    totalMarks <= 0 ||
    totalMarks > 1000 ||
    passingMarks <= 0 ||
    passingMarks > totalMarks
  ) {
    throw new Error("Invalid examination details.");
  }

  const subject = await prisma.subject.findUnique({
    where: { id: subjectId },
  });

  if (!subject) {
    throw new Error("Subject not found.");
  }

  await prisma.exam.create({
    data: {
      name,
      subjectId,
      examDate,
      totalMarks,
      passingMarks,
    },
  });

  revalidatePath("/admin/examinations");
  revalidatePath("/teacher/subjects");
}

export async function saveMarks(formData: FormData) {
  const user = await requireRole("TEACHER");

  const examId = String(formData.get("examId") ?? "");

  if (!examId) {
    throw new Error("Exam ID is required.");
  }

  await prisma.$transaction(async (tx) => {
    // Lock the exam row to prevent marks being changed
    // while the administrator is publishing results.
    await tx.$queryRaw`
      SELECT "id" FROM public."Exam"
      WHERE "id" = ${examId}
      FOR UPDATE
    `;

    const exam = await tx.exam.findFirst({
      where: {
        id: examId,
        isPublished: false,
        subject: {
          teacherId: user.teacher!.id,
        },
      },
      include: {
        subject: true,
      },
    });

    if (!exam) {
      throw new Error("Exam unavailable or already published.");
    }

    if (
      exam.examDate.toISOString().slice(0, 10) > getTodayDate()
    ) {
      throw new Error("The examination has not taken place.");
    }

    const students = await tx.student.findMany({
      where: {
        classId: exam.subject.classId,
        status: "APPROVED",
      },
      select: { id: true },
    });

    if (students.length === 0) {
      throw new Error("No enrolled students.");
    }

    for (const student of students) {
      const raw = formData.get(`marks_${student.id}`);

      if (typeof raw !== "string" || !raw.trim()) {
        throw new Error("Marks are required for every student.");
      }

      const marks = Number(raw);

      if (
        !Number.isInteger(marks) ||
        marks < 0 ||
        marks > exam.totalMarks
      ) {
        throw new Error("Invalid marks.");
      }

      await tx.result.upsert({
        where: {
          examId_studentId: {
            examId,
            studentId: student.id,
          },
        },
        update: {
          marksObtained: marks,
        },
        create: {
          examId,
          studentId: student.id,
          marksObtained: marks,
        },
      });
    }
  });

  revalidatePath("/teacher/subjects", "layout");
  revalidatePath("/admin/examinations");
}

export async function publishResults(formData: FormData) {
  await requireRole("ADMIN");

  const examId = String(formData.get("examId") ?? "");

  if (!examId) {
    throw new Error("Exam ID is required.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT "id" FROM public."Exam"
      WHERE "id" = ${examId}
      FOR UPDATE
    `;

    const exam = await tx.exam.findUnique({
      where: { id: examId },
      include: { subject: true },
    });

    if (!exam || exam.isPublished) {
      throw new Error("Exam unavailable.");
    }

    if (
      exam.examDate.toISOString().slice(0, 10) > getTodayDate()
    ) {
      throw new Error("Cannot publish a future examination.");
    }

    const students = await tx.student.findMany({
      where: {
        classId: exam.subject.classId,
        status: "APPROVED",
      },
      select: { id: true },
    });

    const resultCount = await tx.result.count({
      where: {
        examId,
        studentId: {
          in: students.map((student) => student.id),
        },
      },
    });

    if (
      students.length === 0 ||
      resultCount !== students.length
    ) {
      throw new Error("All student marks must be submitted first.");
    }

    await tx.exam.update({
      where: { id: examId },
      data: { isPublished: true },
    });
  });

  revalidatePath("/admin/examinations");
  revalidatePath("/student/results");
  revalidatePath("/teacher/subjects", "layout");
}
