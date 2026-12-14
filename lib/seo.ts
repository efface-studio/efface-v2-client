import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { projectKeys, projectPath, type ProjectKey } from "./projectPages";

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://efface.dev");
export const indexedPages = ["/", ...projectKeys.map(projectPath), "/jiwan-seo"] as const;
type PagePath = (typeof indexedPages)[number] | "/policies";
type Policy = { pageTitle: string; pageLead: string };
export type Page = "home" | "profile" | ProjectKey;

export function pageUrl(locale: Locale, path: PagePath) {
  return new URL(getPathname({ locale, href: path }), siteUrl).href;
}

export function pageLanguages(path: PagePath) {
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, pageUrl(locale, path)])),
    "x-default": pageUrl(routing.defaultLocale, path),
  };
}

export function pagePath(page: Page) {
  if (page === "home") return "/";
  if (page === "profile") return "/jiwan-seo";
  return projectPath(page);
}

export async function pageMetadata(locale: string, page: Page | Policy): Promise<Metadata> {
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale });
  const brand = t("Footer.business.brand");
  const path = typeof page === "string" ? pagePath(page) : "/policies";
  const title = typeof page === "string" ? t(`Meta.${page}.title`) : `${page.pageTitle} | ${brand}`;
  const description = typeof page === "string" ? t(`Meta.${page}.description`) : page.pageLead;
  const canonical = pageUrl(locale, path);
  // Bump v when the social preview changes so link-preview caches pick it up.
  const image = new URL("/og.jpg?v=2", siteUrl).href;

  return {
    title,
    description,
    alternates: { canonical, languages: pageLanguages(path) },
    robots: path === "/policies"
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      type: page === "profile" ? "profile" : "website",
      url: canonical,
      siteName: brand,
      title,
      description,
      locale: locale === "ko" ? "ko_KR" : "en_US",
      alternateLocale: locale === "ko" ? "en_US" : "ko_KR",
      images: [{ url: image, width: 1200, height: 630, alt: brand }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
