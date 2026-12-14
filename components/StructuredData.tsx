import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { ProfileCareer, ProfileLink } from "@/components/ProfilePanel";
import type { WorkGroup } from "@/components/sections/Work/Work.types";
import { WORK_FEATURED } from "@/components/sections/Work/Work.constants";
import { routing } from "@/i18n/routing";
import { projectKeys, projectPath } from "@/lib/projectPages";
import { pagePath, pageUrl, siteUrl, type Page } from "@/lib/seo";

/** One identity per entity across languages. Each translated document gets its own URL. */
export default async function StructuredData({ page }: { page: Page }) {
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations();
  const url = pageUrl(locale, pagePath(page));
  const site = { "@id": new URL("#website", siteUrl).href };
  const studio = { "@id": new URL("#organization", siteUrl).href };
  const founder = { "@id": `${pageUrl(routing.defaultLocale, "/jiwan-seo")}#person` };
  const brand = { name: t("Footer.business.brand"), alternateName: t("Meta.alternateName") };
  const document = {
    "@id": `${url}#page`,
    url,
    inLanguage: locale,
    name: t(`Meta.${page}.title`),
    description: t(`Meta.${page}.description`),
    isPartOf: site,
    publisher: studio,
  };

  const graph: object[] = [];
  if (page === "home" || page === "profile") {
    const links: ProfileLink[] = t.raw("Profile.links");
    const career: ProfileCareer[] = t.raw("Profile.career");
    graph.push(
      {
        "@type": "Organization",
        ...studio,
        ...brand,
        url: siteUrl.href,
        logo: new URL("/icon-192.png", siteUrl).href,
        ...(page === "home" && {
          email: t("Footer.business.email"),
          address: {
            "@type": "PostalAddress",
            streetAddress: t("Footer.business.address"),
            addressCountry: "KR",
          },
        }),
        sameAs: ["https://github.com/efface-studio"],
        founder,
      },
      {
        "@type": "Person",
        ...founder,
        name: t("Profile.name"),
        alternateName: t("Profile.nameAlt"),
        givenName: t("Meta.givenName"),
        familyName: t("Meta.familyName"),
        url: pageUrl(locale, "/jiwan-seo"),
        image: new URL("/about/founder-photo.webp", siteUrl).href,
        jobTitle: career.find((job) => job.key === "efface")?.role,
        worksFor: studio,
        sameAs: links.map(({ href }) => href),
      }
    );
  }

  if (page === "home") {
    graph.push(
      { "@type": "WebSite", ...site, ...brand, url: siteUrl.href, publisher: studio },
      {
        "@type": "WebPage",
        ...document,
        mainEntity: studio,
        hasPart: projectKeys.map((key) => ({
          "@type": "WebPage",
          "@id": `${pageUrl(locale, projectPath(key))}#page`,
          url: pageUrl(locale, projectPath(key)),
          name: t(`Meta.${key}.title`),
        })),
      }
    );
  } else if (page === "profile") {
    graph.push({ "@type": "ProfilePage", ...document, mainEntity: founder });
  } else {
    const groups: WorkGroup[] = t.raw("Work.groups");
    const project = groups.flatMap((group) => group.projects).find(({ key }) => key === page);
    const feature = WORK_FEATURED.find(({ key }) => key === page);
    if (!project || !feature) notFound();
    graph.push({
      "@type": "WebPage",
      ...document,
      mainEntity: {
        "@type": "CreativeWork",
        "@id": `${pageUrl(routing.defaultLocale, projectPath(page))}#project`,
        name: project.name,
        description: project.desc,
        url: feature.links?.web,
        image: feature.shots.map((src) => new URL(src, siteUrl).href),
        contributor: { ...studio, "@type": "Organization", ...brand },
      },
    });
  }

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
