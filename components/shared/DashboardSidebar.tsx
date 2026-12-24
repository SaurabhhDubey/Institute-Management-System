"use client";

import { useState } from "react";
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
  Menu,
  X,
  UserCircle,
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
    { name: "Notices", href: "/admin/notices", icon: Megaphone },
    { name: "Fees", href: "/admin/fees", icon: Wallet },
  ],

  TEACHER: [
    { name: "Dashboard", href: "/teacher/dashboard", icon: LayoutDashboard },
    { name: "My Subjects", href: "/teacher/subjects", icon: BookOpen },
    { name: "Notices", href: "/teacher/notices", icon: Megaphone },
  ],

  STUDENT: [
    { name: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
    { name: "My Subjects", href: "/student/subjects", icon: BookOpen },
    { name: "Attendance", href: "/student/attendance", icon: ClipboardCheck },
    { name: "Results", href: "/student/results", icon: Award },
    { name: "Notices", href: "/student/notices", icon: Megaphone },
    { name: "My Fees", href: "/student/fees", icon: Wallet },
    { name: "AI Assistant", href: "/student/chatbot", icon: Bot },
  ],
};

type Role = keyof typeof menus;

type SidebarProps = {
  role: Role;
  userName?: string;
};

export default function DashboardSidebar({
  role,
  userName,
}: SidebarProps) {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <aside
      className="sticky top-0 z-30 flex w-full shrink-0
      flex-col bg-slate-900 text-white
      md:h-dvh md:w-64 md:self-start"
    >
      {/* Logo and mobile menu button */}

      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-2">
            <GraduationCap size={26} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              St Marrys
            </h1>

            <p className="text-xs text-gray-400">
              {role} PANEL
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 hover:bg-slate-800 md:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="dashboard-navigation"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Navigation container */}

      <div
        id="dashboard-navigation"
        className={`
          ${isOpen ? "flex" : "hidden"}
          min-h-0 max-h-[calc(100dvh-5rem)]
          flex-1 flex-col overflow-y-auto
          md:flex md:max-h-none md:overflow-hidden
        `}
      >
        {/* Navigation links */}

        <nav className="flex flex-col gap-1.5 px-4 pb-4 md:flex-1 md:overflow-y-auto">
          {menus[role].map((item) => {
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3
                  rounded-lg px-4 py-3 text-sm
                  font-medium transition-colors ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-300 hover:bg-slate-800 hover:text-white"
                  }`}
              >
                <item.icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Profile and logout section */}

        <div className="mt-auto border-t border-slate-700 p-4">
          {userName && (
            <div className="mb-4 flex items-center gap-3">
              <UserCircle size={36} className="shrink-0 text-gray-300" />

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {userName}
                </p>

                <p className="text-xs capitalize text-gray-400">
                  {role.toLowerCase()}
                </p>
              </div>
            </div>
          )}

          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}