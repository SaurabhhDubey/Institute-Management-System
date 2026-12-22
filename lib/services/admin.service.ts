
import "server-only";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function getAdminDashboardStats() {

  await requireRole("ADMIN");

  const [
    totalUsers,
    totalStudents,
    totalTeachers,
    totalAdmins,
    pendingTeachers,
    pendingStudents,
  ] = await Promise.all([

    prisma.user.count(),

    prisma.user.count({
      where: { role: "STUDENT" },
    }),

    prisma.user.count({
      where: { role: "TEACHER" },
    }),

    prisma.user.count({
      where: { role: "ADMIN" },
    }),

    prisma.teacher.count({
      where: { status: "PENDING" },
    }),

    prisma.student.count({
      where: { status: "PENDING" },
    }),

  ]);

  return {
    totalUsers,
    totalStudents,
    totalTeachers,
    totalAdmins,
    pendingTeachers,
    pendingStudents,
  };
}
