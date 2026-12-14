export const FOUNDER_PHOTO = "/about/founder-photo.webp";

type CareerLogo = {
  src: string;
  width: number;
  height: number;
  className?: string;
};

/** Career logos by company key, background removed. Logos drawn in black take
 *  a white fill so they read on the dark panel; a company missing here falls
 *  back to its initial. efface uses `LogoMark` directly. */
export const CAREER_LOGOS: Partial<Record<string, CareerLogo>> = {
  // Slightly smaller — the heavy wordmark reads large next to the others.
  hivits: { src: "/about/career/hivits-white.svg", width: 118, height: 48, className: "max-h-7 max-w-14" },
  alivebrush: { src: "/about/career/alivebrush-logo.webp", width: 132, height: 96 },
  uslash: { src: "/about/career/uslash-logo.webp", width: 574, height: 96 },
  // Its navy wordmark sinks into the dark panel; lifted, not recoloured.
  gsm: { src: "/about/career/gsm-logo.webp", width: 100, height: 61, className: "brightness-[1.7]" },
};
