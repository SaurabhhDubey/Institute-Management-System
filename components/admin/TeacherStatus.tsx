
type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

interface TeacherStatusProps {
  status: ApprovalStatus;
}

export default function TeacherStatus({
  status,
}: TeacherStatusProps) {

  const styles = {
    PENDING: "bg-yellow-100 text-yellow-700",
    APPROVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}
