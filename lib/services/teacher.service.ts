
import "server-only";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function getAllTeachers() {
  await requireRole("ADMIN");

  const teachers = await prisma.teacher.findMany({
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          createdAt: true,
        },
      },
    },

    orderBy: {
      user: {
        createdAt: "desc",
      },
    },
  });

  return teachers;
}
