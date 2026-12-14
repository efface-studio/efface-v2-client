import en from "@/messages/en.json";
import ko from "@/messages/ko.json";
import type { Locale } from "@/i18n/routing";
import type { Block, PolicySection } from "./policies.types";

export function refundPolicy(locale: Locale): PolicySection {
  const { intro, items, ...metadata } = (locale === "ko" ? ko : en).RefundPolicy;
  return {
    id: "refund",
    num: "03",
    ...metadata,
    blocks: [
      { kind: "p", text: intro },
      ...items.map<Block>((item) => ({ kind: "h", ...item })),
    ],
  };
}
