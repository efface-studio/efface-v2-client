"use client";

import type { RefObject } from "react";
import { Link } from "@/i18n/navigation";
import type { FooterBottomLink, FooterTagline } from "./Footer.types";

/** Footer tagline and secondary links. */
export default function FooterBar({
  hostRef,
  tagline,
  strikeRef,
  links,
}: {
  hostRef: RefObject<HTMLDivElement | null>;
  tagline: FooterTagline;
  strikeRef: RefObject<HTMLSpanElement | null>;
  links: FooterBottomLink[];
}) {
  return (
    <div
      ref={hostRef}
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 24,
        flexWrap: "wrap",
        borderTop: "1px solid #1B1B22",
        marginTop: 26,
        padding: "24px 0 30px",
        opacity: 0,
      }}
    >
      <p className="footer-tagline">
        {tagline.before}
        {tagline.struck && (
          <span
            style={{ position: "relative", display: "inline-block", color: "#6E6E78" }}
          >
            {tagline.struck}
            <span
              ref={strikeRef}
              aria-hidden
              style={{
                position: "absolute",
                left: "-3%",
                right: "-3%",
                top: "53%",
                height: "0.07em",
                borderRadius: 2,
                background: "#3B82F6",
                transform: "scaleX(0)",
                transformOrigin: "left",
              }}
            />
          </span>
        )}
        {tagline.after}
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="footer-link"
            style={{ fontSize: 13, color: "#6E6E78" }}
          >
            {l.t}
            <span className="footer-hl" aria-hidden />
          </Link>
        ))}
      </div>
    </div>
  );
}
