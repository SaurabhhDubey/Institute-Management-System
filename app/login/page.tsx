"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, ArrowRight, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

type Role = "admin" | "teacher" | "student";

export default function LoginPage() {

  const [role, setRole] = useState<Role>("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const roles: { value: Role; label: string }[] = [
    { value: "admin", label: "Admin" },
    { value: "teacher", label: "Teacher" },
    { value: "student", label: "Student" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");

    // Validate input
    if (!email.trim() || !password) {
      const message = "Please enter your email and password.";

      setError(message);
      toast.warning(message);

      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          role,
        }),
      });

      const data = await response.json().catch(() => null);

      // Handle login failure
      if (!response.ok || !data || data.success === false) {
        const message = data?.message || "Login failed.";

        setError(message);
        toast.error(message);

        return;
      }

      // Redirect according to verified database role
      let dashboardPath: string;

      switch (data.user?.role) {
        case "ADMIN":
          dashboardPath = "/admin/dashboard";
          break;

        case "TEACHER":
          dashboardPath = "/teacher/dashboard";
          break;

        case "STUDENT":
          dashboardPath = "/student/dashboard";
          break;

        default:
          setError("Invalid user role.");
          toast.error("Invalid user role.");
          return;
      }

      // Success notification
      toast.success("Login successful! Welcome back.");

      router.replace(dashboardPath);

    } catch {
      const message = "Something went wrong. Please try again.";

      setError(message);
      toast.error(message);

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-800 via-violet-700 to-orange-600 relative overflow-hidden px-4 py-10">

      {/* Ambient blobs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-40 pointer-events-none" />

      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-orange-500 rounded-full blur-3xl opacity-40 pointer-events-none" />

      {/* Card */}
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md px-8 py-10">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-7">

          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-orange-500 flex items-center justify-center shadow">
            <GraduationCap size={20} className="text-white" />
          </div>

          <span className="text-lg font-bold text-gray-900 tracking-tight">
            St Marrys
          </span>

        </div>

        {/* Heading */}
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
          Welcome <span className="text-violet-600">back</span>
        </h1>

        <p className="text-sm text-gray-500 mt-1.5 mb-6">
          Sign in to your institute portal
        </p>

        {/* Role Tabs */}
        <div className="flex bg-gray-100 rounded-xl p-1 gap-1 mb-6">

          {roles.map((r) => (

            <button
              key={r.value}
              type="button"
              onClick={() => setRole(r.value)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer
                ${role === r.value
                  ? "bg-white text-violet-600 font-semibold shadow"
                  : "text-gray-500 hover:text-gray-700"
                }`}
            >

              {r.label}

            </button>

          ))}

        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          {/* Email */}
          <div className="flex flex-col gap-1.5">

            <label
              htmlFor="email"
              className="text-sm font-semibold text-gray-700"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@institute.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 focus:bg-white transition"
            />

          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">

            <div className="flex items-center justify-between">

              <label
                htmlFor="password"
                className="text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <a
                href="#"
                className="text-xs text-violet-600 font-medium hover:underline"
              >
                Forgot password?
              </a>

            </div>

            <div className="relative">

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 pr-11 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 focus:bg-white transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition cursor-pointer"
                aria-label="Toggle password visibility"
              >

                {showPassword
                  ? <EyeOff size={16} />
                  : <Eye size={16} />
                }

              </button>

            </div>
          </div>

          {/* Error */}
          {error && (

            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
              {error}
            </div>

          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-orange-500 text-white text-sm font-semibold shadow-md hover:opacity-90 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-1"
          >

            {isLoading ? (

              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />

            ) : (

              <>
                Sign in
                <ArrowRight size={15} />
              </>

            )}

          </button>

        </form>

   {/* Divider */}
<div className="flex items-center gap-3 my-6">

  <span className="flex-1 h-px bg-gray-200" />

  <span className="text-xs text-gray-400">
    New to St Marrys?
  </span>

  <span className="flex-1 h-px bg-gray-200" />

</div>

{/* Sign Up Button */}
<Link
  href="/registration"
  className="flex items-center justify-center gap-2 w-full py-3
  rounded-xl border border-violet-600 text-violet-600
  text-sm font-semibold hover:bg-violet-50 transition-all"
>
  Sign up
  <ArrowRight size={15} />
</Link>

{/* Contact */}
<p className="mt-5 text-center text-sm text-gray-500">

  Contact your{" "}

  <a
    href="mailto:admin@institute.edu"
    className="text-violet-600 font-medium hover:underline"
  >
    institute administrator
  </a>{" "}

  for assistance.

</p>

      </div>

    </div>
  );
}