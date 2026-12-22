
import "server-only";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function getAllStudents() {
  await requireRole("ADMIN");

  return prisma.student.findMany({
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
}
