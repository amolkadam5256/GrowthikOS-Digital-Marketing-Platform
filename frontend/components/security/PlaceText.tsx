import type { Session } from "@/services/authService";

/** Where a login came from, and how sure we are. A guess is never shown as a fact. */
export function PlaceText({ login }: { login: Pick<Session, "location" | "location_source" | "accuracy_km"> }) {
  if (!login.location) return <span>Place not known</span>;
  return (
    <span>
      <span translate="no">{login.location}</span>
      {" · "}
      {login.location_source === "browser"
        ? <span>{`shared from the device, within about ${login.accuracy_km} km`}</span>
        : <span>guess from the internet connection</span>}
    </span>
  );
}
