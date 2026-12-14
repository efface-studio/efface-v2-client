import { Boxes, Calculator, FlaskConical, Globe, KeyRound, Layers, type LucideIcon } from "lucide-react";
import type * as Marks from "./stackMarks";

type MarkId = keyof typeof Marks;

/** Brand marks (simple-icons) by tool name, without its version. */
const ICONS: Partial<Record<string, MarkId>> = {
  Anthropic: "siAnthropic",
  "AWS S3": "AMAZON_S3",
  "AWS SES": "AMAZON_SES",
  "Canvas API": "siHtml5",
  Capacitor: "siCapacitor",
  Cloudflare: "siCloudflare",
  "Cloudflare Workers": "siCloudflareworkers",
  Docker: "siDocker",
  Drizzle: "siDrizzle",
  Electron: "siElectron",
  "electron-updater": "siElectron",
  Expo: "siExpo",
  "expo-notifications": "siExpo",
  "expo-router": "siExpo",
  Express: "siExpress",
  FastAPI: "siFastapi",
  Fastify: "siFastify",
  "Firebase (FCM)": "siFirebase",
  "Framer Motion": "siFramer",
  "GitHub Actions": "siGithubactions",
  "Google Cloud Vision": "siGooglecloud",
  // ISR is a Next.js rendering mode, jose a JWT library.
  ISR: "siNextdotjs",
  jose: "siJsonwebtokens",
  MediaPipe: "siMediapipe",
  NestJS: "siNestjs",
  OpenAI: "OPENAI",
  "Next.js": "siNextdotjs",
  "Node.js": "siNodedotjs",
  "node:test": "siNodedotjs",
  oxlint: "siOxc",
  pino: "siPino",
  "pnpm workspaces": "siPnpm",
  PostgreSQL: "siPostgresql",
  pgvector: "siPostgresql",
  "Supabase Postgres": "siSupabase",
  Prisma: "siPrisma",
  "pydantic-ai": "siPydantic",
  "Radix UI": "siRadixui",
  React: "siReact",
  "React Native": "siReact",
  "React Hook Form": "siReacthookform",
  "TanStack Query": "siReactquery",
  "React Router": "siReactrouter",
  Redis: "siRedis",
  Resend: "siResend",
  "S3 (RustFS)": "siRustfs",
  sharp: "siSharp",
  "Socket.IO": "siSocketdotio",
  SQLAlchemy: "siSqlalchemy",
  Supabase: "siSupabase",
  "Supabase Storage": "siSupabase",
  Swagger: "siSwagger",
  "Swift (macOS widget)": "siSwift",
  "Swift Package Manager": "siSwift",
  "Tailwind CSS": "siTailwindcss",
  Tauri: "siTauri",
  "Testing Library": "siTestinglibrary",
  "three.js": "siThreedotjs",
  Vercel: "siVercel",
  Vite: "siVite",
  Vitest: "siVitest",
  WebAuthn: "siWebauthn",
  WebRTC: "siWebrtc",
  "YouTube Data API v3": "siYoutube",
  Zod: "siZod",
  // Apple's own frameworks carry no mark of their own — the Apple logo stands in.
  Combine: "siApple",
  UIKit: "siApple",
  RxSwift: "siReactivex",
  SQLite: "siSqlite",
};

/** Marks simple-icons doesn't carry, as 96px lossless WebP images in `public/stack/` taken
 *  from each project's own site, devicon or svgl. Near-black marks (Tiptap,
 *  Reanimated) were lightened the same way `isDark` does for the paths. */
const IMAGES: Record<string, string> = {
  // Official multi-colour marks, where the single-colour simple-icons glyph
  // reads as a different logo.
  C: "/stack/c.svg",
  "C++": "/stack/cplusplus.svg",
  JavaScript: "/stack/javascript.svg",
  Python: "/stack/python.svg",
  Swift: "/stack/swift.svg",
  "Swift Concurrency": "/stack/swift.svg",
  SwiftUI: "/stack/swift.svg",
  TypeScript: "/stack/typescript.svg",
  ExcelJS: "/stack/exceljs.webp",
  "fast-check": "/stack/fast-check.webp",
  motion: "/stack/motion.webp",
  "next-intl": "/stack/next-intl.webp",
  Orval: "/stack/orval.webp",
  "React Navigation": "/stack/react-navigation.webp",
  Reanimated: "/stack/reanimated.webp",
  Tiptap: "/stack/tiptap.webp",
  "Toss Securities Open API": "/stack/toss.webp",
  Tuist: "/stack/tuist.webp",
  Zustand: "/stack/zustand.webp",
};

/** Libraries and concepts with no logo of their own get a plain glyph for what
 *  they do, so every item in a list still lines up behind a mark. */
const GLYPHS: Partial<Record<string, LucideIcon>> = {
  argon2: KeyRound,
  CDN: Globe,
  "decimal.js": Calculator,
  MVC: Boxes,
  MVVM: Layers,
  supertest: FlaskConical,
};

export type StackIcon =
  | { kind: "symbol"; id: MarkId }
  | { kind: "image"; src: string }
  | { kind: "glyph"; Glyph: LucideIcon };

/** The mark for a stack item like "Next.js 16" or "Prisma 6", if there is one. */
export function stackIcon(item: string): StackIcon | undefined {
  const name = item.replace(/\s+v?\d+(\.\d+)*$/, "");
  const id = ICONS[item] ?? ICONS[name];
  if (id) return { kind: "symbol", id };
  const src = IMAGES[item] ?? IMAGES[name];
  if (src) return { kind: "image", src };
  const Glyph = GLYPHS[item] ?? GLYPHS[name];
  return Glyph ? { kind: "glyph", Glyph } : undefined;
}
