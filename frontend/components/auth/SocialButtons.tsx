"use client";

import { BrandIcon } from "@/components/shared/BrandIcon";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/useApi";
import { getSocialProviders, socialLoginUrl } from "@/services/authService";

/** Shows only the providers that are set up on the server, so no button leads nowhere. */
export function SocialButtons({ onPick }: { onPick?: (provider: string) => void }) {
  const { data } = useApi(getSocialProviders);
  if (!data?.length) return null;
  return (
    <div className="mb-6 space-y-6">
      <div className="flex gap-2">
        {data.map((provider) => (
          <Button
            key={provider.slug}
            type="button"
            variant="outline"
            className="h-11 flex-1"
            aria-label={`Continue with ${provider.name}`}
            title={`Continue with ${provider.name}`}
            onClick={() => (onPick ? onPick(provider.slug) : window.location.assign(socialLoginUrl(provider.slug)))}
          >
            <BrandIcon name={provider.slug} />
          </Button>
        ))}
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or use your email or mobile number <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}

const names: Record<string, string> = { google: "Google", microsoft: "Microsoft", facebook: "Facebook", github: "GitHub" };

/** The server sends back a short code. Unknown codes show nothing. */
export function readSocialResult(hash: string): { code: string; text: string } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const code = params.get("social") ?? "";
  const name = names[params.get("provider") ?? ""] ?? "This service";
  const texts: Record<string, string> = {
    cancelled: "The sign-in was cancelled.",
    old: "This sign-in took too long or was opened in another browser. Please try again.",
    failed: `${name} did not answer correctly. Please try again.`,
    no_email: `${name} did not share a confirmed email address. Sign up with your email or mobile number instead.`,
    exists: `An account with this email already exists. Sign in with your password, then connect ${name} under Settings, Profile.`,
    signed_out: "Please sign in again, then connect the account.",
    suspended: "This account cannot sign in. Please contact support.",
    taken: `This ${name} account is connected to another GrowthikOS account.`,
    connected: `${name} is connected.`,
    mfa_required: "Enter the code from your authenticator app.",
    device_limit: "Your plan's device limit is reached: you are already signed in on another device.",
  };
  return Object.hasOwn(texts, code) ? { code, text: texts[code] } : null;
}
