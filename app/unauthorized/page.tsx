
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">

      <ShieldAlert size={64} className="text-red-500" />

      <h1 className="text-5xl font-bold mt-6 text-gray-900">
        403
      </h1>

      <h2 className="text-2xl font-semibold mt-2 text-gray-600">
        Access Denied
      </h2>

      <p className="text-gray-500 mt-3">
        You do not have permission to access this page.
      </p>

      <Link
        href="/login"
        className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg"
      >
        Back to Login
      </Link>

    </div>
  );
}
