"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Connection } from "@/services/whatsappService";

type Meta = {
  init: (options: object) => void;
  login: (done: (answer: { authResponse?: { code?: string } | null }) => void, options: object) => void;
};
declare global {
  interface Window { FB?: Meta; fbAsyncInit?: () => void }
}

export type FromMeta = { waba_id: string; phone_number_id: string; code: string };

/** Opens Meta's own window. The person signs in and picks the number there; we never see their password. */
export function ConnectWithMeta({ setup, disabled, onDone, onError }: {
  setup: NonNullable<Connection["one_click"]>; disabled: boolean; onDone: (result: FromMeta) => void; onError: (message: string) => void;
}) {
  const [ready, setReady] = useState(false);
  const ids = useRef<{ waba_id: string; phone_number_id: string } | null>(null);

  useEffect(() => {
    const start = () => {
      window.FB?.init({ appId: setup.app_id, autoLogAppEvents: false, xfbml: false, version: setup.version });
      setReady(true);
    };
    if (window.FB) start();
    else {
      window.fbAsyncInit = start;
      const script = document.createElement("script");
      script.src = "https://connect.facebook.net/en_US/sdk.js";
      script.async = true;
      script.crossOrigin = "anonymous";
      document.head.append(script);
    }

    // Meta's window tells us which number was chosen.
    const listen = (event: MessageEvent) => {
      if (event.origin !== "https://www.facebook.com" && !/^https:\/\/([a-z0-9-]+\.)+facebook\.com$/.test(event.origin)) return;
      try {
        const { type, event: what, data } = JSON.parse(event.data);
        if (type === "WA_EMBEDDED_SIGNUP" && String(what).startsWith("FINISH") && data?.waba_id && data?.phone_number_id) {
          ids.current = { waba_id: String(data.waba_id), phone_number_id: String(data.phone_number_id) };
        }
      } catch {
        // Other messages of Meta's script.
      }
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [setup]);

  const open = () => {
    ids.current = null;
    window.FB?.login(
      (answer) => {
        const code = answer.authResponse?.code;
        if (code && ids.current) onDone({ ...ids.current, code });
        else onError("The connection was not finished. Please try again and complete every step in Meta's window.");
      },
      { config_id: setup.config_id, response_type: "code", override_default_response_type: true, extras: { setup: {} } },
    );
  };

  return <Button disabled={disabled || !ready} onClick={open}>Connect with Meta</Button>;
}
