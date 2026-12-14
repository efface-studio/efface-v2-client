"use client";

import type { RefObject } from "react";
import { Link } from "@/i18n/navigation";
import { MONO } from "./Footer.constants";
import type { FooterGroup, FooterPolicy, FooterRow } from "./Footer.types";

function RowValue({ row }: { row: FooterRow }) {
  if (!row.href) return <span className="footer-col__value">{row.v}</span>;
  const external = row.href.startsWith("http");
  return (
    <a
      href={row.href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="footer-link"
      style={{ color: "#A9A9B2" }}
    >
      {row.v}
      <span className="footer-hl" aria-hidden />
    </a>
  );
}

export default function FooterMeta({
  hostRef,
  groups,
  policies,
  policyLabel,
}: {
  hostRef: RefObject<HTMLDivElement | null>;
  groups: FooterGroup[];
  policies: FooterPolicy[];
  policyLabel: string;
}) {
  const contacts = groups.filter((group) => !group.plain);
  const linkGroups = groups.filter((group) => group.plain);

  return (
    <>
      <div
        className="footer-contacts"
        role="region"
        aria-label={contacts.map((group) => group.label).join(" / ")}
        tabIndex={0}
      >
        {contacts.map((group) => (
          <section key={group.label} className="footer-contacts__group">
            <h3 className="footer-col__label" style={{ fontFamily: MONO }}>{group.label}</h3>
            <dl className="footer-contacts__items">
              {group.rows.map((row) => (
                <div key={row.k} className="footer-contacts__item">
                  <dt className="footer-col__key">{row.k}</dt>
                  <dd><RowValue row={row} /></dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <div ref={hostRef} className="footer-meta" style={{ opacity: 0 }}>
        {linkGroups.map((group) => (
          <div key={group.label} className="footer-col">
            <div className="footer-col__label" style={{ fontFamily: MONO }}>
              {group.label}
            </div>
            {group.rows.map((row) => (
              <RowValue key={row.k} row={row} />
            ))}
          </div>
        ))}

        <div data-tour="policy" className="footer-col">
          <div className="footer-col__label" style={{ fontFamily: MONO }}>
            {policyLabel}
          </div>
          {policies.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="footer-link"
              style={{
                width: "fit-content",
                fontSize: 13.5,
                fontWeight: p.strong ? 600 : undefined,
                color: p.strong ? "#D8D8DE" : "#A9A9B2",
              }}
            >
              {p.t}
              <span className="footer-hl" aria-hidden />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
