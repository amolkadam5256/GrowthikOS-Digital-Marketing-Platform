/**
 * Global loading UI — shown while a page segment is loading.
 */
export default function Loading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-border border-t-primary" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
