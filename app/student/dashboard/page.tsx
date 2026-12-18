import { requireRole } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function StudentDashboard() {
  const user = await requireRole("STUDENT");

  return (
    <div className="min-h-screen bg-gray-50 p-8">

      {/* Welcome Section */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user.firstName}!
          </h1>

          <p className="text-gray-500 mt-2">
            Welcome to your student dashboard.
          </p>
        </div>

        <LogoutButton />
      </div>

      {/* Student Profile */}
      <div className="bg-white rounded-xl shadow-sm border p-6">

        <h2 className="text-xl font-semibold mb-6 text-black">
          Student Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div>
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="font-medium text-black">
              {user.firstName} {user.lastName}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-medium text-black">{user.email}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Phone Number</p>
            <p className="font-medium text-black">
              {user.phone ?? "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Role</p>
            <p className="font-medium text-black">{user.role}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Roll Number</p>
            <p className="font-medium text-black">
              {user.student?.rollNumber ?? "Not assigned"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Class</p>
            <p className="font-medium text-black">
              {user.student?.class ?? "Not assigned"}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}