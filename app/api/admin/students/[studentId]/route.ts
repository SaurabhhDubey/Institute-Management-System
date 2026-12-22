
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ studentId: string }> }
) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 }
      );
    }

    const { studentId } = await params;

    const body = await request.json().catch(() => null);
    const status = body?.status;

    if (status !== "APPROVED" && status !== "REJECTED") {
      return NextResponse.json(
        { success: false, message: "Invalid approval status." },
        { status: 400 }
      );
    }

    const result = await prisma.student.updateMany({
      where: {
        id: studentId,
        status: "PENDING",
      },
      data: {
        status,
        approvedAt:
          status === "APPROVED" ? new Date() : null,
      },
    });

    if (result.count === 0) {
      const student = await prisma.student.findUnique({
        where: { id: studentId },
      });

      if (!student) {
        return NextResponse.json(
          { success: false, message: "Student not found." },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: "Student application already processed.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        status === "APPROVED"
          ? "Student approved successfully."
          : "Student rejected successfully.",
      studentId,
      status,
    });

  } catch (error) {
    console.error("Student approval error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 }
    );
  }
}
