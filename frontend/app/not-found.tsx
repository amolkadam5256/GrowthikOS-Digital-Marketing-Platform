import Link from "next/link";

/**
 * Global 404 page — shown when no route matches.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <span className="heading-hero text-primary-400">
        404
      </span>
      <h1 className="heading-app text-foreground">Page not found</h1>
      <p className="max-w-md text-base text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
      >
        Back to home
      </Link>
    </main>
  );
}
