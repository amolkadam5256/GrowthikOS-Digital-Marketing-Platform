"use client";

import { useState } from "react";
import { MapPin, Monitor, Smartphone, Tablet } from "lucide-react";
import { PlaceText } from "@/components/security/PlaceText";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { forgetPlace, revokeOtherSessions, revokeSession, sharePlace, type Session } from "@/services/authService";

const icons: Record<string, typeof Monitor> = { mobile: Smartphone, tablet: Tablet };

const position = () =>
  new Promise<GeolocationCoordinates>((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("This browser cannot share a place."));
    navigator.geolocation.getCurrentPosition(
      (found) => resolve(found.coords),
      (problem) => reject(new Error(
        problem.code === problem.PERMISSION_DENIED
          ? "You did not allow it, so nothing was saved. Everything keeps working."
          : "Your place could not be found. Please try again.",
      )),
      { timeout: 15000, maximumAge: 300000 },
    );
  });

export function MyDevices({ sessions, onChange, onNotMe }: { sessions: Session[]; onChange: () => void; onNotMe: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<unknown>, after = onChange) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      after();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "This did not work. Please try again.");
    }
    setBusy(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Signed-in devices</CardTitle>
          {sessions.length > 1 && (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => run(revokeOtherSessions)}>Sign out all other devices</Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <ErrorNote>{error}</ErrorNote>
        {sessions.map((session) => {
          const Icon = icons[session.device_type ?? ""] ?? Monitor;
          return (
            <div key={session.id} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-400">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 basis-48 space-y-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                    <span translate="no">{session.browser} · {session.os}</span>
                    {session.is_current && <Badge>This device</Badge>}
                    {session.is_new_device && <Badge variant="outline">New device</Badge>}
                    {session.is_new_place && <Badge variant="outline">New state</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground"><PlaceText login={session} /></p>
                  <p className="text-xs text-muted-foreground">
                    <span>Last active:</span> <span translate="no">{new Date(session.last_activity_at).toLocaleString()} · {session.ip_address}</span>
                  </p>
                </div>
                {!session.is_current && (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => run(() => revokeSession(session.id))}>Sign out</Button>
                    <Button
                      variant="ghost" size="sm" disabled={busy} className="text-destructive-text"
                      onClick={() => run(() => revokeSession(session.id), () => { onChange(); onNotMe(); })}
                    >
                      This was not me
                    </Button>
                  </div>
                )}
              </div>
              {session.is_current && (
                <div className="mt-4 border-t border-border pt-4">
                  <p className="text-xs text-muted-foreground">
                    Share the place of this device, and a login from elsewhere is easier to spot. We keep only the nearest town, for 180 days. Managers of your organization who may see the activity log can see it too.
                  </p>
                  {session.location_source === "browser" ? (
                    <Button variant="ghost" size="sm" className="mt-2" disabled={busy} onClick={() => run(forgetPlace)}>Remove my place</Button>
                  ) : (
                    <Button variant="outline" size="sm" className="mt-2" disabled={busy} onClick={() => run(async () => sharePlace(await position()))}>
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      Share my place
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
