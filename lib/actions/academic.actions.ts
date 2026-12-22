
"use server";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createClass(formData: FormData) {
  await requireRole("ADMIN");

  const name = String(formData.get("name") ?? "").trim();

  if (!name || name.length > 100) {
    throw new Error("Valid class name is required.");
  }

  const existingClass = await prisma.class.findUnique({
    where: { name },
  });

  if (existingClass) {
    throw new Error("Class already exists.");
  }

  await prisma.class.create({
    data: { name },
  });

  revalidatePath("/admin/classes");
  revalidatePath("/admin/subjects");
}

export async function createSubject(formData: FormData) {
  await requireRole("ADMIN");

  const name = String(formData.get("name") ?? "").trim();
  const code = String(formData.get("code") ?? "")
    .trim()
    .toUpperCase();

  const classId = String(formData.get("classId") ?? "");
  const teacherId = String(formData.get("teacherId") ?? "");

  if (!name || !code || !classId ||
      name.length > 100 || code.length > 30) {
    throw new Error("Valid subject details are required.");
  }

  const existingClass = await prisma.class.findUnique({
    where: { id: classId },
  });

  if (!existingClass) {
    throw new Error("Class not found.");
  }

  if (teacherId) {
    const teacher = await prisma.teacher.findFirst({
      where: {
        id: teacherId,
        status: "APPROVED",
      },
    });

    if (!teacher) {
      throw new Error("Only approved teachers can be assigned.");
    }
  }

  const existingSubject = await prisma.subject.findUnique({
    where: {
      classId_code: {
        classId,
        code,
      },
    },
  });

  if (existingSubject) {
    throw new Error("Subject code already exists in this class.");
  }

  await prisma.subject.create({
    data: {
      name,
      code,
      classId,
      teacherId: teacherId || null,
    },
  });

  revalidatePath("/admin/subjects");
  revalidatePath("/admin/classes");
}


export async function assignStudentClass(formData: FormData) {
  await requireRole("ADMIN");

  const studentId = String(
    formData.get("studentId") ?? ""
  );

  const classId = String(
    formData.get("classId") ?? ""
  );

  if (!studentId || !classId) {
    throw new Error("Student and class are required.");
  }

  const selectedClass = await prisma.class.findUnique({
    where: { id: classId },
  });

  if (!selectedClass) {
    throw new Error("Class not found.");
  }

  const result = await prisma.student.updateMany({
    where: {
      id: studentId,
      status: "APPROVED",
      classId: null,
    },
    data: {
      classId: selectedClass.id,
    },
  });

  if (result.count === 0) {
    throw new Error(
      "Student is not approved or already assigned."
    );
  }

  revalidatePath("/admin/students");
  revalidatePath("/admin/classes");
  revalidatePath("/admin/enrollments");
  revalidatePath("/student/dashboard");
}
