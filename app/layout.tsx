import type { Metadata } from "next";
import "./globals.css";

// Next automatically prepends the multi-size app/favicon.ico.
export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    // A missing icon was previously cached at the unversioned URL.
    apple: { url: "/apple-touch-icon.png?v=1", type: "image/png", sizes: "180x180" },
  },
};

// Pass-through root layout. The [locale] layout owns the <html>/<body> shell so
// it can set `lang` per locale. Next.js just requires this file to exist.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
