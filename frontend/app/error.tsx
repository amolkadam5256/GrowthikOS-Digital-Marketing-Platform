"use client";

import { useEffect } from "react";

/**
 * Global error boundary — catches runtime errors in any route segment.
 * Must be a Client Component ("use client").
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // TODO: Send to error monitoring service (e.g. Sentry)
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="heading-app text-foreground">
        Something went wrong
      </h1>
      <p className="max-w-md text-base text-muted-foreground">
        An unexpected error occurred. Please try again, or contact support if
        the problem persists.
      </p>
      {error.digest && (
        <p className="text-xs text-muted-foreground">
          Error ID: <code>{error.digest}</code>
        </p>
      )}
      <button
        onClick={reset}
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
      >
        Try again
      </button>
    </main>
  );
}
