
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { email, password, role } = await request.json();

    // 1. Validate required fields
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password ||
      typeof role !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill all required fields.",
        },
        { status: 400 }
      );
    }

    // 2. Validate role
    if (!["admin", "teacher", "student"].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid role.",
        },
        { status: 400 }
      );
    }

    // 3. Create Supabase server client
    const supabase = await createClient();

    // 4. Authenticate user
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

    if (error || !data.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid credentials or email not verified.",
        },
        { status: 401 }
      );
    }

    // 5. Find user in Prisma database
    const user = await prisma.user.findUnique({
      where: {
        id: data.user.id,
      },
    });

    if (!user) {
      await supabase.auth.signOut({ scope: "local" });

      return NextResponse.json(
        {
          success: false,
          message: "User profile not found.",
        },
        { status: 404 }
      );
    }

    // 6. Verify selected role
    if (user.role !== role.toUpperCase()) {
      await supabase.auth.signOut({ scope: "local" });

      return NextResponse.json(
        {
          success: false,
          message: "You have selected an incorrect role.",
        },
        { status: 403 }
      );
    }

    // Temporary restriction until teacher approval is implemented
    if (user.role === "TEACHER") {
      await supabase.auth.signOut({ scope: "local" });

      return NextResponse.json(
        {
          success: false,
          message: "Teacher access is not enabled yet.",
        },
        { status: 403 }
      );
    }

    // 7. Return successful response
    return NextResponse.json(
      {
        success: true,
        message: "Login successful.",
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}
