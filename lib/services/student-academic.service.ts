
import "server-only";

import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function getStudentAcademics() {
  const user = await requireRole("STUDENT");
  const student = user.student!;

  const subjects = student.classId
    ? await prisma.subject.findMany({
        where: {
          classId: student.classId,
        },
        include: {
          class: true,
          teacher: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      })
    : [];

  const attendance = await prisma.attendance.findMany({
    where: {
      studentId: student.id,
    },
    select: {
      subjectId: true,
      status: true,
      date: true,
    },
  });

  const total = attendance.length;

  const present = attendance.filter(
    (item) => item.status === "PRESENT"
  ).length;

  const absent = attendance.filter(
    (item) => item.status === "ABSENT"
  ).length;

  const late = attendance.filter(
    (item) => item.status === "LATE"
  ).length;

  const percentage =
    total > 0
      ? Number((((present + late) / total) * 100).toFixed(2))
      : null;

  const assignedClass = student.classId
    ? await prisma.class.findUnique({
        where: { id: student.classId },
      })
    : null;

  return {
    user,
    student,
    subjects,
    attendance,
    assignedClass,
    stats: {
      total,
      present,
      absent,
      late,
      percentage,
    },
  };
}
