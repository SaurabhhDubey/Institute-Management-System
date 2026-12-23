
import { requireRole } from "@/lib/auth";
import AcademicChatbot from "@/components/student/AcademicChatbot";

export default async function ChatbotPage() {
  await requireRole("STUDENT");

  return (
    <div className="p-6 text-gray-900">

      <h1 className="mb-2 text-3xl font-bold">
        AI Academic Assistant
      </h1>

      <p className="mb-6 text-gray-500">
        Your personalized academic support assistant.
      </p>

      <AcademicChatbot />

    </div>
  );
}
