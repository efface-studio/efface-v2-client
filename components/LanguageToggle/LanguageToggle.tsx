"use client";

import { Fragment, useTransition } from "react";
import { useLocale } from "next-intl";
import { getPathname, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import type { LanguageToggleProps } from "./LanguageToggle.types";

const LINK_BASE =
  "text-xs tracking-wide transition-colors duration-200 disabled:opacity-100";

/**
 * Real links let crawlers and no-script visitors reach both languages.
 * Keep the existing client-side replace behavior for ordinary clicks.
 */
export default function LanguageToggle({ className }: LanguageToggleProps) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const switchTo = (next: Locale) => {
    if (next === locale) return;
    startTransition(() => {
      router.replace(pathname, { locale: next });
    });
  };

  return (
    <div
      className={cn("flex items-center gap-1.5 font-mono", isPending && "opacity-60", className)}
      aria-label="Language"
    >
      {routing.locales.map((l, i) => (
        <Fragment key={l}>
          {i > 0 && (
            <span className="text-fg-faint/50" aria-hidden>
              /
            </span>
          )}
          <a
            href={getPathname({ locale: l, href: pathname })}
            hrefLang={l}
            lang={l}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
              event.preventDefault();
              switchTo(l);
            }}
            className={cn(
              LINK_BASE,
              locale === l ? "text-fg" : "text-fg-faint hover:text-fg-dim"
            )}
            aria-current={locale === l}
          >
            {l.toUpperCase()}
          </a>
        </Fragment>
      ))}
    </div>
  );
}
