"use client";

import { useTranslations } from "next-intl";
import FooterBusiness from "./FooterBusiness";
import FooterBar from "./FooterBar";
import FooterMeta from "./FooterMeta";
import Wordmark from "./Wordmark";
import { parseTagline } from "./parseTagline";
import { useFooterMotion } from "./useFooterMotion";
import type { FooterBottomLink, FooterGroup, FooterPolicy } from "./Footer.types";

export default function Footer() {
  const t = useTranslations("Footer");
  const groups = t.raw("groups") as FooterGroup[];
  const policies = t.raw("policies") as FooterPolicy[];
  const bottomLinks = t.raw("bottomLinks") as FooterBottomLink[];
  const tagline = parseTagline(t.raw("tagline") as string);

  const { rootRef, wipeRef, headRef, metaRef, strikeRef, barRef, canvasRef, cwrapRef } =
    useFooterMotion();

  return (
    <footer
      id="footer"
      ref={rootRef}
      style={{
        position: "relative",
        background: "var(--color-bg)",
        color: "#EDEDEF",
        borderTop: "1px solid #1B1B22",
        overflow: "hidden",
      }}
    >
      <div
        ref={wipeRef}
        className="footer-wipe"
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "72px 24px 0",
          boxSizing: "border-box",
          maskImage: "linear-gradient(115deg, rgba(0,0,0,1) -15%, rgba(0,0,0,0) 0%)",
          willChange: "mask-image",
        }}
      >
        <div ref={headRef} className="footer-head">
          <FooterBusiness />
          <FooterMeta
            hostRef={metaRef}
            groups={groups}
            policies={policies}
            policyLabel={t("policyLabel")}
          />
        </div>

        <Wordmark wrapRef={cwrapRef} canvasRef={canvasRef} />

        <FooterBar
          hostRef={barRef}
          tagline={tagline}
          strikeRef={strikeRef}
          links={bottomLinks}
        />
      </div>
    </footer>
  );
}
