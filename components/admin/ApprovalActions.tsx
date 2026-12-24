"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

interface ApprovalActionsProps {
  id: string;
  status: ApprovalStatus;
  type: "teachers" | "students";
}

export default function ApprovalActions({
  id,
  status,
  type,
}: ApprovalActionsProps) {

  const router = useRouter();

  const [loading, setLoading] = useState<
    "APPROVED" | "REJECTED" | null
  >(null);

  const [error, setError] = useState("");
  const [processed, setProcessed] = useState(false);

  async function handleUpdate(
    newStatus: "APPROVED" | "REJECTED"
  ) {
    if (loading || processed) return;

    const action =
      newStatus === "APPROVED" ? "approve" : "reject";

    const person =
      type === "teachers" ? "teacher" : "student";

    const personLabel =
      type === "teachers" ? "Teacher" : "Student";

    if (!window.confirm(
      `Are you sure you want to ${action} this ${person}?`
    )) {
      return;
    }

    setLoading(newStatus);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/${type}/${id}`,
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

        const message = data?.message || "Update failed.";

        setError(message);
        toast.error(message);

        return;
      }

      // Success notification
      toast.success(
        newStatus === "APPROVED"
          ? `${personLabel} approved successfully!`
          : `${personLabel} rejected successfully!`
      );

      setProcessed(true);
      router.refresh();

    } catch (error) {
      console.error(error);

      setError("Something went wrong.");
      toast.error("Something went wrong.");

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

        <button
          type="button"
          disabled={loading !== null}
          onClick={() => handleUpdate("APPROVED")}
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

        <button
          type="button"
          disabled={loading !== null}
          onClick={() => handleUpdate("REJECTED")}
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