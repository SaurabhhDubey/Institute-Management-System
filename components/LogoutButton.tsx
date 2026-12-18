
"use client";

import { useState } from "react";
import { LogOut, Loader2 } from "lucide-react";

export default function LogoutButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Logout failed.");
        return;
      }

      window.location.replace("/login");

    } catch (error) {
  console.error("Frontend logout error:", error);

  setError(
    error instanceof Error
      ? error.message
      : "Something went wrong."
  );
} finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoading}
        className="flex items-center gap-2 rounded-lg
        bg-red-600 px-4 py-2 text-white
        hover:bg-red-700 disabled:opacity-50"
      >
        {isLoading ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <LogOut size={18} />
        )}

        {isLoading ? "Logging out..." : "Logout"}
      </button>

      {error && (
        <p className="text-sm text-red-500 mt-2">
          {error}
        </p>
      )}
    </div>
  );
}
