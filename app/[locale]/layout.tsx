import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/seo";
import { BuildHost } from "@/components/BuildMode";

// Preload only the original subset used by the hero, including its Latin text.
const primaryFont = localFont({
  src: "../../node_modules/pretendard/dist/web/variable/woff2-dynamic-subset/PretendardVariable.subset.91.woff2",
  weight: "45 920",
  display: "swap",
  variable: "--font-primary",
  adjustFontFallback: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: "efface",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  // Server sections already pass rendered content or project props. Only
  // the small Work.featured labels are read from the client provider.
  const {
    Meta: _meta, About: _about, Testimonials: _testimonials, Approach: _approach,
    Work: { featured }, ...messages
  } = await getMessages();

  return (
    // The head script below sets `--svh` on <html> before React hydrates.
    <html lang={locale} className={`dark ${primaryFont.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0a0a0b" />
        {/* A viewport height that holds still: phone browsers (in-app ones
            especially, where svh tracks the live height) resize the viewport
            as their bars show on scroll-up, and every pinned scene sized off it
            jumped. Measured once, re-measured only when the width changes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var w=0;function s(){if(innerWidth!==w){w=innerWidth;document.documentElement.style.setProperty("--svh",innerHeight/100+"px")}}s();addEventListener("resize",s)})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-bg text-fg antialiased">
        <NextIntlClientProvider messages={{ ...messages, Work: { featured } }}>
          {children}
          <BuildHost />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
