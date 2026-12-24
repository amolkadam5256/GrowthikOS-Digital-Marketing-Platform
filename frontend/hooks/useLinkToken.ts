import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const read = () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";

/** One-time token from an email link (`#token=...`). Null while loading, empty if missing. */
export function useLinkToken(): string | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
