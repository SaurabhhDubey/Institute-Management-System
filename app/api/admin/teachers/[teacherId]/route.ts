
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ teacherId: string }> }
) {
  try {
    // 1. Check authentication
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    // 2. Check administrator permission
    if (currentUser.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied.",
        },
        { status: 403 }
      );
    }

    // 3. Extract teacher ID
    const { teacherId } = await params;

    // 4. Extract request body
    const body = await request.json().catch(() => null);
    const status = body?.status;

    // 5. Validate approval status
    if (status !== "APPROVED" && status !== "REJECTED") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid approval status.",
        },
        { status: 400 }
      );
    }

    // 6. Update only a pending teacher
    const result = await prisma.teacher.updateMany({
      where: {
        id: teacherId,
        status: "PENDING",
      },
      data: {
        status,
        approvedAt:
          status === "APPROVED" ? new Date() : null,
      },
    });

    // 7. Check whether the update succeeded
    if (result.count === 0) {
      const teacher = await prisma.teacher.findUnique({
        where: {
          id: teacherId,
        },
      });

      if (!teacher) {
        return NextResponse.json(
          {
            success: false,
            message: "Teacher not found.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: "Teacher application already processed.",
        },
        { status: 409 }
      );
    }

    // 8. Return success response
    return NextResponse.json(
      {
        success: true,
        message:
          status === "APPROVED"
            ? "Teacher approved successfully."
            : "Teacher rejected successfully.",
        teacherId,
        status,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Teacher approval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}
