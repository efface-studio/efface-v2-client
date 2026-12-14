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

function MetaGroup({ group }: { group: FooterGroup }) {
  return (
    <section className="footer-col">
      <h3 className="footer-col__label" style={{ fontFamily: MONO }}>
        {group.label}
      </h3>
      {group.rows.map((row) => (
        <div key={row.k} className="footer-col__row">
          {!group.plain && <span className="footer-col__key">{row.k}</span>}
          <RowValue row={row} />
        </div>
      ))}
    </section>
  );
}

/**
 * The meta columns. Each direct child of `.footer-meta` is a column, and the
 * entrance sequence staggers them by DOM order — so nothing else may be
 * inserted at this level.
 */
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
  return (
    <div ref={hostRef} className="footer-meta" style={{ opacity: 0 }}>
      <div className="footer-contact-stack">
        {groups.filter((group) => !group.plain).map((group) => (
          <MetaGroup key={group.label} group={group} />
        ))}
      </div>
      {groups.filter((group) => group.plain).map((group) => (
        <MetaGroup key={group.label} group={group} />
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
  );
}
