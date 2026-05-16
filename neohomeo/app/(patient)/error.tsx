"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PatientError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center space-y-4 max-w-md">
        <h2 className="text-xl font-heading font-bold text-gray-900">Something went wrong</h2>
        <p className="text-sm text-gray-500">
          {error.message || "An unexpected error occurred. Please try again."}
        </p>
        <Button
          onClick={reset}
          className="text-white"
          style={{ backgroundColor: "#2A5C8D" }}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}
