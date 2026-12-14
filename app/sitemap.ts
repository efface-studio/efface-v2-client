import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { indexedPages, pageImages, pageLanguages, pagePath, pageUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexedPages.flatMap((page) => {
    const path = pagePath(page);
    const images = pageImages(page);
    return routing.locales.map((locale) => ({
      url: pageUrl(locale, path),
      alternates: { languages: pageLanguages(path) },
      images,
    }));
  });
}
