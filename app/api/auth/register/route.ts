
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import prisma from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  let authUserId: string | null = null;

  try {
    const body = await request.json();

    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      confirmPassword,
      role,
      rollNumber,
      class: studentClass,
      employeeId,
      department,
    } = body;

    // 1. Validate common fields
    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !password ||
      !confirmPassword
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields." },
        { status: 400 }
      );
    }

    if (password.length < 8 || password !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 8 characters and both passwords must match.",
        },
        { status: 400 }
      );
    }

    // 2. Only allow student and teacher registration
    if (role !== "student" && role !== "teacher") {
      return NextResponse.json(
        { success: false, message: "Invalid registration role." },
        { status: 400 }
      );
    }

    if (
      role === "student" &&
      (!rollNumber?.trim() || !studentClass?.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Roll number and class are required." },
        { status: 400 }
      );
    }

    if (
      role === "teacher" &&
      (!employeeId?.trim() || !department?.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Employee ID and department are required." },
        { status: 400 }
      );
    }

    // 3. Check duplicate student/teacher identifiers
    if (role === "student") {
      const existingStudent = await prisma.student.findUnique({
        where: { rollNumber: rollNumber.trim() },
      });

      if (existingStudent) {
        return NextResponse.json(
          { success: false, message: "Roll number already exists." },
          { status: 409 }
        );
      }
    }

    if (role === "teacher") {
      const existingTeacher = await prisma.teacher.findUnique({
        where: { employeeId: employeeId.trim() },
      });

      if (existingTeacher) {
        return NextResponse.json(
          { success: false, message: "Employee ID already exists." },
          { status: 409 }
        );
      }
    }

    // 4. Create Supabase Auth account
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
          detectSessionInUrl: false,
        },
      }
    );

    const { data: authData, error: authError } =
      await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

    if (authError) {
      return NextResponse.json(
        { success: false, message: authError.message },
        { status: 400 }
      );
    }

    if (!authData.user) {
      return NextResponse.json(
        { success: false, message: "Unable to create account." },
        { status: 400 }
      );
    }

    authUserId = authData.user.id;

    // 5. Save user and role-specific profile using Prisma
    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id: authUserId!,
          email: email.trim(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          role: role === "student" ? "STUDENT" : "TEACHER",
        },
      });

      if (role === "student") {
        await tx.student.create({
          data: {
            userId: authUserId!,
            rollNumber: rollNumber.trim(),
            class: studentClass.trim(),
          },
        });
      } else {
        await tx.teacher.create({
          data: {
            userId: authUserId!,
            employeeId: employeeId.trim(),
            department: department.trim(),
          },
        });
      }
    });

    // 6. Return success
    return NextResponse.json(
      {
        success: true,
        message: authData.session
          ? "Registration successful. You can now log in."
          : "Registration successful. Please check your email for confirmation.",
        requiresEmailConfirmation: !authData.session,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    // 7. Clean up Auth account if Prisma profile creation failed
    if (authUserId) {
      try {
        const admin = createAdminClient();
        const { error: deleteError } =
          await admin.auth.admin.deleteUser(authUserId);

        if (deleteError) {
          console.error("Auth cleanup failed:", deleteError);
        }
      } catch (cleanupError) {
        console.error("Auth cleanup failed:", cleanupError);
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: "Registration failed. Please try again.",
      },
      { status: 500 }
    );
  }
}
