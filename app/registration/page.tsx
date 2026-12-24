"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  ArrowRight,
  GraduationCap,
  User,
  Mail,
  Phone,
  Lock,
  ChevronDown,
} from "lucide-react";

import Link from "next/link";
import { toast } from "sonner";

type Role = "teacher" | "student";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  rollNumber: string;
  class: string;
  employeeId: string;
  department: string;
  password: string;
  confirmPassword: string;
}

const DEPARTMENTS = [
  "Mathematics", "Science", "English", "History",
  "Computer Science", "Physics", "Chemistry", "Biology",
  "Commerce", "Arts",
];

const CLASSES = [
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",
  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10",
  "Class 11 (Science)", "Class 11 (Commerce)", "Class 11 (Arts)",
  "Class 12 (Science)", "Class 12 (Commerce)", "Class 12 (Arts)",
];

export default function RegisterPage() {

  const [role, setRole] = useState<Role>("student");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    rollNumber: "",
    class: "",
    employeeId: "",
    department: "",
    password: "",
    confirmPassword: "",
  });

  const roles: { value: Role; label: string }[] = [
    { value: "student", label: "Student" },
    { value: "teacher", label: "Teacher" },
  ];

  const set = (field: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {

      setForm((prev) => ({
        ...prev,
        [field]: e.target.value,
      }));

      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    };

  // Form validation

  const validate = (): boolean => {

    const newErrors: Partial<FormData> = {};

    if (!form.firstName.trim())
      newErrors.firstName = "Required";

    if (!form.lastName.trim())
      newErrors.lastName = "Required";

    if (!form.email.trim())
      newErrors.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Invalid email";

    if (!form.phone.trim())
      newErrors.phone = "Required";

    if (role === "student") {

      if (!form.rollNumber.trim())
        newErrors.rollNumber = "Required";

      if (!form.class)
        newErrors.class = "Required";
    }

    if (role === "teacher") {

      if (!form.employeeId.trim())
        newErrors.employeeId = "Required";

      if (!form.department)
        newErrors.department = "Required";
    }

    if (!form.password)
      newErrors.password = "Required";
    else if (form.password.length < 8)
      newErrors.password = "Min 8 characters";

    if (!form.confirmPassword)
      newErrors.confirmPassword = "Required";
    else if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle registration

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    setApiError("");
    setSuccessMessage("");

    // Validation warning
    if (!validate()) {
      toast.warning("Please correct the highlighted fields.");
      return;
    }

    setIsLoading(true);

    try {

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          role,
        }),
      });

      const data = await response.json().catch(() => null);

      // Registration failed
      if (!response.ok || !data?.success) {

        const message =
          typeof data?.message === "string" && data.message
            ? data.message
            : "Registration failed.";

        setApiError(message);
        toast.error(message);

        return;
      }

      // Registration successful
      const message =
        typeof data.message === "string" && data.message
          ? data.message
          : data.requiresEmailConfirmation
            ? "Registration successful. Please check your email for confirmation."
            : "Registration successful.";

      setSuccessMessage(message);
      toast.success(message);

    } catch {

      const message = "Something went wrong. Please try again.";

      setApiError(message);
      toast.error(message);

    } finally {

      setIsLoading(false);

    }
  };

  // Input styling

  const inputClass = (field: keyof FormData) =>
    `w-full pl-10 pr-4 py-2.5 rounded-xl border bg-gray-50 text-sm text-gray-900 placeholder-gray-400 outline-none transition ${
      errors[field]
        ? "border-red-400 focus:ring-2 focus:ring-red-400/20 focus:bg-white"
        : "border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 focus:bg-white"
    }`;

  const selectClass = (field: keyof FormData) =>
    `w-full pl-10 pr-8 py-2.5 rounded-xl border bg-gray-50 text-sm text-gray-900 outline-none appearance-none transition cursor-pointer ${
      errors[field]
        ? "border-red-400 focus:ring-2 focus:ring-red-400/20"
        : "border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
    }`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-800 via-violet-700 to-orange-600 relative overflow-hidden px-4 py-10">

      {/* Background blobs */}

      <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-40 pointer-events-none" />

      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-orange-500 rounded-full blur-3xl opacity-40 pointer-events-none" />

      {/* Registration Card */}

      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-lg px-8 py-10">

        {/* Logo */}

        <div className="flex items-center gap-3 mb-2">

          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-orange-500 flex items-center justify-center shadow">
            <GraduationCap size={20} className="text-white" />
          </div>

          <div>
            <p className="text-[11px] text-gray-400 font-medium leading-none mb-0.5">
              Managed by
            </p>

            <span className="text-sm font-bold text-gray-900 tracking-tight">
              St. Mary's Institute
            </span>
          </div>

        </div>

        {/* Heading */}

        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight leading-tight mt-5">
          Create an <span className="text-violet-600">account</span>
        </h1>

        <p className="text-sm text-gray-500 mt-1.5 mb-6">
          Register to join St. Mary's Institute portal
        </p>

        {/* Role Tabs */}

        <div className="flex bg-gray-100 rounded-xl p-1 gap-1 mb-6">

          {roles.map((r) => (

            <button
              key={r.value}
              type="button"
              onClick={() => {
                setRole(r.value);
                setErrors({});
              }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                role === r.value
                  ? "bg-white text-violet-600 font-semibold shadow"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {r.label}
            </button>

          ))}

        </div>

        {/* Registration Form */}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Name Row */}

          <div className="grid grid-cols-2 gap-3">

            {/* First Name */}

            <div className="flex flex-col gap-1.5">

              <label className="text-sm font-semibold text-gray-700">
                First Name
              </label>

              <div className="relative">

                <User
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="John"
                  value={form.firstName}
                  onChange={set("firstName")}
                  className={inputClass("firstName")}
                />

              </div>

              {errors.firstName && (
                <p className="text-xs text-red-500">
                  {errors.firstName}
                </p>
              )}

            </div>

            {/* Last Name */}

            <div className="flex flex-col gap-1.5">

              <label className="text-sm font-semibold text-gray-700">
                Last Name
              </label>

              <div className="relative">

                <User
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Doe"
                  value={form.lastName}
                  onChange={set("lastName")}
                  className={inputClass("lastName")}
                />

              </div>

              {errors.lastName && (
                <p className="text-xs text-red-500">
                  {errors.lastName}
                </p>
              )}

            </div>

          </div>

          {/* Email */}

          <div className="flex flex-col gap-1.5">

            <label className="text-sm font-semibold text-gray-700">
              Email Address
            </label>

            <div className="relative">

              <Mail
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                placeholder="you@stmarys.edu"
                value={form.email}
                onChange={set("email")}
                className={inputClass("email")}
              />

            </div>

            {errors.email && (
              <p className="text-xs text-red-500">
                {errors.email}
              </p>
            )}

          </div>

          {/* Phone */}

          <div className="flex flex-col gap-1.5">

            <label className="text-sm font-semibold text-gray-700">
              Phone Number
            </label>

            <div className="relative">

              <Phone
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={set("phone")}
                className={inputClass("phone")}
              />

            </div>

            {errors.phone && (
              <p className="text-xs text-red-500">
                {errors.phone}
              </p>
            )}

          </div>

          {/* Student Fields */}

          {role === "student" && (

            <div className="grid grid-cols-2 gap-3">

              {/* Roll Number */}

              <div className="flex flex-col gap-1.5">

                <label className="text-sm font-semibold text-gray-700">
                  Roll Number
                </label>

                <div className="relative">

                  <User
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    placeholder="SM2024001"
                    value={form.rollNumber}
                    onChange={set("rollNumber")}
                    className={inputClass("rollNumber")}
                  />

                </div>

                {errors.rollNumber && (
                  <p className="text-xs text-red-500">
                    {errors.rollNumber}
                  </p>
                )}

              </div>

              {/* Class */}

              <div className="flex flex-col gap-1.5">

                <label className="text-sm font-semibold text-gray-700">
                  Class
                </label>

                <div className="relative">

                  <GraduationCap
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <select
                    value={form.class}
                    onChange={set("class")}
                    className={selectClass("class")}
                  >

                    <option value="">Select class</option>

                    {CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}

                  </select>

                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />

                </div>

                {errors.class && (
                  <p className="text-xs text-red-500">
                    {errors.class}
                  </p>
                )}

              </div>

            </div>

          )}

          {/* Teacher Fields */}

          {role === "teacher" && (

            <div className="grid grid-cols-2 gap-3">

              {/* Employee ID */}

              <div className="flex flex-col gap-1.5">

                <label className="text-sm font-semibold text-gray-700">
                  Employee ID
                </label>

                <div className="relative">

                  <User
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    placeholder="TCH2024001"
                    value={form.employeeId}
                    onChange={set("employeeId")}
                    className={inputClass("employeeId")}
                  />

                </div>

                {errors.employeeId && (
                  <p className="text-xs text-red-500">
                    {errors.employeeId}
                  </p>
                )}

              </div>

              {/* Department */}

              <div className="flex flex-col gap-1.5">

                <label className="text-sm font-semibold text-gray-700">
                  Department
                </label>

                <div className="relative">

                  <GraduationCap
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <select
                    value={form.department}
                    onChange={set("department")}
                    className={selectClass("department")}
                  >

                    <option value="">Select dept.</option>

                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}

                  </select>

                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />

                </div>

                {errors.department && (
                  <p className="text-xs text-red-500">
                    {errors.department}
                  </p>
                )}

              </div>

            </div>

          )}

          {/* Passwords */}

          <div className="grid grid-cols-2 gap-3">

            {/* Password */}

            <div className="flex flex-col gap-1.5">

              <label className="text-sm font-semibold text-gray-700">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 8 chars"
                  value={form.password}
                  onChange={set("password")}
                  className={`${inputClass("password")} pr-10`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition cursor-pointer"
                >
                  {showPassword
                    ? <EyeOff size={15} />
                    : <Eye size={15} />
                  }
                </button>

              </div>

              {errors.password && (
                <p className="text-xs text-red-500">
                  {errors.password}
                </p>
              )}

            </div>

            {/* Confirm Password */}

            <div className="flex flex-col gap-1.5">

              <label className="text-sm font-semibold text-gray-700">
                Confirm Password
              </label>

              <div className="relative">

                <Lock
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={set("confirmPassword")}
                  className={`${inputClass("confirmPassword")} pr-10`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition cursor-pointer"
                >
                  {showConfirm
                    ? <EyeOff size={15} />
                    : <Eye size={15} />
                  }
                </button>

              </div>

              {errors.confirmPassword && (
                <p className="text-xs text-red-500">
                  {errors.confirmPassword}
                </p>
              )}

            </div>

          </div>

          {/* API Error Message */}

          {apiError && (

            <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-sm">
              {apiError}
            </div>

          )}

          {/* Success Message */}

          {successMessage && (

            <div className="bg-green-50 border border-green-200 text-green-600 p-3 rounded-xl text-sm">
              {successMessage}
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
                Create Account
                <ArrowRight size={15} />
              </>

            )}

          </button>

        </form>

        {/* Footer */}

        <div className="flex items-center gap-3 my-5">

          <span className="flex-1 h-px bg-gray-200" />

          <span className="text-xs text-gray-400">
            already have an account?
          </span>

          <span className="flex-1 h-px bg-gray-200" />

        </div>

        <p className="text-center text-sm text-gray-500">

          <Link
            href="/login"
            className="text-violet-600 font-semibold hover:underline"
          >
            Sign in to St. Mary's portal
          </Link>

        </p>

      </div>

    </div>
  );
}