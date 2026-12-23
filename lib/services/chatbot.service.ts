
import "server-only";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils/currency";
import type { ChatIntent } from "@/lib/ai/question-router";

export async function getAcademicAnswer(intent: ChatIntent) {
  const user = await getCurrentUser();

  if (
    !user ||
    user.role !== "STUDENT" ||
    user.student?.status !== "APPROVED"
  ) {
    throw new Error("Access denied.");
  }

  const student = user.student;

  switch (intent) {
    case "ATTENDANCE": {
      const records = await prisma.attendance.findMany({
        where: {
          studentId: student.id,
        },
        select: {
          status: true,
        },
      });

      const total = records.length;

      if (total === 0) {
        return "Your attendance has not been recorded yet.";
      }

      const present = records.filter(
        (record) => record.status === "PRESENT"
      ).length;

      const late = records.filter(
        (record) => record.status === "LATE"
      ).length;

      const absent = total - present - late;

      const percentage = (
        ((present + late) / total) * 100
      ).toFixed(2);

      return [
        `Your overall attendance is ${percentage}%.`,
        "",
        `Total recorded classes: ${total}`,
        `Present: ${present}`,
        `Absent: ${absent}`,
        `Late: ${late}`,
        "",
        Number(percentage) >= 75
          ? "You meet the configured 75% attendance threshold."
          : "Your attendance is below the configured 75% threshold.",
      ].join("\n");
    }

    case "FEES": {
      const fees = await prisma.fee.findMany({
        where: {
          studentId: student.id,
        },
      });

      if (fees.length === 0) {
        return "No fee records are available.";
      }

      const total = fees.reduce(
        (sum, fee) => sum + fee.amount,
        0
      );

      const paid = fees
        .filter((fee) => fee.status === "PAID")
        .reduce((sum, fee) => sum + fee.amount, 0);

      return [
        "Here is your fee summary:",
        "",
        `Total fees: ${formatCurrency(total)}`,
        `Paid amount: ${formatCurrency(paid)}`,
        `Outstanding: ${formatCurrency(total - paid)}`,
        "",
        "Visit My Fees for detailed payment information.",
      ].join("\n");
    }

    case "RESULTS": {
      const results = await prisma.result.findMany({
        where: {
          studentId: student.id,
          exam: {
            isPublished: true,
          },
        },
        include: {
          exam: {
            include: {
              subject: true,
            },
          },
        },
        orderBy: {
          exam: {
            examDate: "desc",
          },
        },
        take: 10,
      });

      if (results.length === 0) {
        return "No published examination results are available.";
      }

      const lines = results.map((result) => {
        const passed =
          result.marksObtained >= result.exam.passingMarks;

        return (
          `${result.exam.subject.name} — ${result.exam.name}: ` +
          `${result.marksObtained}/${result.exam.totalMarks} ` +
          `(${passed ? "PASS" : "FAIL"})`
        );
      });

      return [
        "Here are your latest published results:",
        "",
        ...lines,
        "",
        "Visit My Results to see all examination records.",
      ].join("\n");
    }

    case "SUBJECTS": {
      if (!student.classId) {
        return "You have not been assigned a class yet.";
      }

      const subjects = await prisma.subject.findMany({
        where: {
          classId: student.classId,
        },
        include: {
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
      });

      if (subjects.length === 0) {
        return "No subjects have been assigned to your class.";
      }

      const lines = subjects.map((subject) => {
        const teacher = subject.teacher
          ? `${subject.teacher.user.firstName} ${subject.teacher.user.lastName}`
          : "Not assigned";

        return `${subject.name} (${subject.code}) — Teacher: ${teacher}`;
      });

      return [
        "Your assigned subjects are:",
        "",
        ...lines,
      ].join("\n");
    }

    case "NOTICES": {
      const notices = await prisma.notice.findMany({
        where: {
          audience: {
            in: ["ALL", "STUDENT"],
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
      });

      if (notices.length === 0) {
        return "No announcements are available.";
      }

      const lines = notices.map(
        (notice) =>
          `${notice.title}\n${notice.content.slice(0, 500)}`
      );

      return [
        "Here are the latest announcements:",
        "",
        ...lines,
        "",
        "Visit Notices for complete announcements.",
      ].join("\n\n");
    }

    default:
      return null;
  }
}
