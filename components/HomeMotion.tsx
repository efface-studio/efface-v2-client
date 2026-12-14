"use client";

import { LazyMotion, domAnimation } from "motion/react";
import type { ReactNode } from "react";

// Keep the existing animations available at first render without loading
// Motion's unused drag and layout projection features.
export default function HomeMotion({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation} strict>{children}</LazyMotion>;
}
