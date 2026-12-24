"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

interface TeacherActionsProps {
  teacherId: string;
  status: ApprovalStatus;
}

export default function TeacherActions({
  teacherId,
  status,
}: TeacherActionsProps) {

  const router = useRouter();

  const [loading, setLoading] = useState<
    "APPROVED" | "REJECTED" | null
  >(null);

  const [error, setError] = useState("");
  const [processed, setProcessed] = useState(false);

  async function handleStatusUpdate(
    newStatus: "APPROVED" | "REJECTED"
  ) {

    if (loading || processed) return;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "APPROVED" ? "approve" : "reject"
      } this teacher?`
    );

    if (!confirmed) return;

    setLoading(newStatus);
    setError("");

    try {

      const response = await fetch(
        `/api/admin/teachers/${teacherId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json().catch(() => null);

      // Error notification
      if (!response.ok || !data?.success) {

        const message =
          data?.message || "Failed to update status.";

        setError(message);
        toast.error(message);

        return;
      }

      // Success notification
      toast.success(
        newStatus === "APPROVED"
          ? "Teacher approved successfully!"
          : "Teacher rejected successfully!"
      );

      setProcessed(true);

      router.refresh();

    } catch (error) {

      console.error("Teacher status update error:", error);

      const message = "Something went wrong. Please try again.";

      setError(message);
      toast.error(message);

    } finally {

      setLoading(null);

    }
  }

  if (status !== "PENDING" || processed) {
    return (
      <span className="text-sm text-gray-500">
        Processed
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-2">

      <div className="flex items-center gap-2">

        {/* Approve Button */}
        <button
          type="button"
          disabled={loading !== null}
          onClick={() => handleStatusUpdate("APPROVED")}
          className="flex items-center gap-1 rounded-lg
          bg-green-600 px-3 py-2 text-sm text-white
          hover:bg-green-700 disabled:opacity-50"
        >
          {loading === "APPROVED" ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Check size={16} />
          )}

          Approve
        </button>

        {/* Reject Button */}
        <button
          type="button"
          disabled={loading !== null}
          onClick={() => handleStatusUpdate("REJECTED")}
          className="flex items-center gap-1 rounded-lg
          bg-red-600 px-3 py-2 text-sm text-white
          hover:bg-red-700 disabled:opacity-50"
        >
          {loading === "REJECTED" ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <X size={16} />
          )}

          Reject
        </button>

      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}

    </div>
  );
}