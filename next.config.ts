import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      // The old shop used Korean at / and English at /en. Preserve the
      // original locale before next-intl handles the studio's English prefix.
      ...["/apply", "/terms", "/privacy"].flatMap((path) =>
        ["", "/en"].map((prefix) => ({
          source: prefix + path,
          destination: "https://shop.efface.dev" + prefix + path,
          permanent: true,
        }))
      ),
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.efface\\.dev" }],
        destination: "https://efface.dev/:path*",
        permanent: true,
      },
      // The studio has no locale negotiation. The unprefixed URL is always EN.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/jiwan-seo", destination: "/jiwan-seo", permanent: true },
      { source: "/en/policies", destination: "/policies", permanent: true },
      { source: "/en/work/:project", destination: "/work/:project", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // The interactive code viewer loads these files directly. Keep them
      // crawlable so search engines can read the noindex response header.
      ...["/build-source.json", "/build-source/:path*"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      })),
      // Preserve the existing long cache for lossless logo variants only.
      ...[
        "/:file(.*\\.(?:mp4|webm|jpg|png|svg|woff2))",
        "/stack/:file.webp",
        "/work/rooti/clients/:file.webp",
      ].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      })),
      {
        // Browser icon paths are stable across releases and must revalidate.
        source: "/:icon(apple-touch-icon\\.png|icon-192\\.png|icon\\.svg)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, must-revalidate" }],
      },
      {
        // A shared set of SVG definitions has no standalone image to index.
        source: "/stack/marks.svg",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, must-revalidate" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
