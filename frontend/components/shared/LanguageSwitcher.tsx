"use client";

import { useSyncExternalStore } from "react";
import { Check, Globe2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { changeLanguage, currentLanguage } from "@/i18n/client";
import { defaultLocale, fullLocales, localeMeta } from "@/i18n/config";
import { cn } from "@/lib/utils";

const nothing = () => () => {};

/** Changes the language of the whole site: public pages, sign-in and dashboard. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const current = useSyncExternalStore(nothing, currentLanguage, () => defaultLocale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Change language"
        className={cn("grid h-10 w-10 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground", className)}
      >
        <Globe2 className="h-5 w-5" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-80 w-56 overflow-y-auto" translate="no">
        {fullLocales.map((code) => (
          <DropdownMenuItem key={code} onSelect={() => changeLanguage(code)}>
            <span lang={code} className="flex-1">{localeMeta[code].nativeLabel}</span>
            <span className="text-xs text-muted-foreground">{localeMeta[code].label}</span>
            {code === current && <Check className="h-4 w-4 text-primary-400" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
