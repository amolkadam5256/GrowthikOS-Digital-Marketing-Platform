"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Globe2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { defaultLocale, isLocale, localeMeta, translatedLocales } from "@/i18n/config";

/** Only the homepage is translated, so every choice opens that language's homepage. */
export function LanguageSwitcher() {
  const segment = usePathname().split("/")[1] ?? "";
  const current = isLocale(segment) ? segment : defaultLocale;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Language: ${localeMeta[current].label}`}
        className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <Globe2 className="h-5 w-5" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-80 w-56 overflow-y-auto">
        {translatedLocales.map((code) => (
          <DropdownMenuItem key={code} asChild>
            <Link href={code === defaultLocale ? "/" : `/${code}`} hrefLang={localeMeta[code].intlLocale}>
              <span lang={code} className="flex-1">{localeMeta[code].nativeLabel}</span>
              <span className="text-xs text-muted-foreground">{localeMeta[code].label}</span>
              {code === current && <Check className="h-4 w-4 text-primary-400" aria-hidden="true" />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
