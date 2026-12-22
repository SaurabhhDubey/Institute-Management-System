
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
} from "lucide-react";

import LogoutButton from "@/components/LogoutButton";

const menuItems = [
  {
    name: "Dashboard",
    href: "/teacher/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Subjects",
    href: "/teacher/subjects",
    icon: BookOpen,
  },
];

export default function TeacherSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col
      bg-slate-900 p-5 text-white">

      <div className="mb-10 flex items-center gap-3">
        <GraduationCap size={30} />

        <div>
          <h1 className="text-xl font-bold">St Marrys</h1>
          <p className="text-xs text-gray-400">
            Teacher Panel
          </p>
        </div>
      </div>

      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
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
