
import "server-only";

import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

type Role = "ADMIN" | "TEACHER" | "STUDENT";

// Get the currently authenticated user
export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !authUser) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: authUser.id,
    },
    include: {
      student: true,
      teacher: true,
    },
  });

  return user;
}

// Check whether the user is logged in
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}



export async function requireRole(allowedRole: Role) {

  const user = await requireAuth();

  if (user.role !== allowedRole) {
    redirect("/unauthorized");
  }

  if (
    user.role === "TEACHER" &&
    user.teacher?.status !== "APPROVED"
  ) {
    redirect("/unauthorized");
  }

  if (
    user.role === "STUDENT" &&
    user.student?.status !== "APPROVED"
  ) {
    redirect("/unauthorized");
  }

  return user;
}


