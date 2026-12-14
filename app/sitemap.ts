import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { indexedPages, pageLanguages, pageUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexedPages.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: pageUrl(locale, path),
      alternates: { languages: pageLanguages(path) },
    }))
  );
}
