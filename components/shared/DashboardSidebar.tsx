
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  Award,
  Users,
  School,
  ClipboardList,
  Megaphone,
  Wallet,
  Bot,
} from "lucide-react";

import LogoutButton from "@/components/LogoutButton";

const menus = {
  ADMIN: [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Teachers", href: "/admin/teachers", icon: Users },
    { name: "Students", href: "/admin/students", icon: GraduationCap },
    { name: "Classes", href: "/admin/classes", icon: School },
    { name: "Subjects", href: "/admin/subjects", icon: BookOpen },
    { name: "Enrollments", href: "/admin/enrollments", icon: ClipboardList },
    { name: "Examinations", href: "/admin/examinations", icon: Award },
    { name: "Notices", href: "/admin/notices", icon: Megaphone,},
    { name: "Fees", href: "/admin/fees", icon: Wallet,},
  ],

  TEACHER: [
    { name: "Dashboard", href: "/teacher/dashboard", icon: LayoutDashboard },
    { name: "My Subjects", href: "/teacher/subjects", icon: BookOpen },
    { name: "Notices", href: "/teacher/notices", icon: Megaphone,},
  ],

  STUDENT: [
    { name: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
    { name: "My Subjects", href: "/student/subjects", icon: BookOpen },
    { name: "Attendance", href: "/student/attendance", icon: ClipboardCheck },
    { name: "Results", href: "/student/results", icon: Award },

    { name: "Notices", href: "/student/notices", icon: Megaphone,},
    { name: "My Fees", href: "/student/fees", icon: Wallet,},
    { name: "AI Assistant", href: "/student/chatbot", icon: Bot,},
  ],
};

type Role = keyof typeof menus;

export default function DashboardSidebar({
  role,
}: {
  role: Role;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col
      bg-slate-900 p-5 text-white">

      <div className="mb-10 flex items-center gap-3">
        <GraduationCap size={30} />

        <div>
          <h1 className="text-xl font-bold">St Marrys</h1>
          <p className="text-xs text-gray-400">
            {role} PANEL
          </p>
        </div>
      </div>

      <nav className="flex flex-col gap-2">
        {menus[role].map((item) => {
          const active =
            pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3
                rounded-lg px-4 py-3 ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-slate-800"
                }`}
            >
              <item.icon size={20} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-8">
        <LogoutButton />
      </div>

    </aside>
  );
}
