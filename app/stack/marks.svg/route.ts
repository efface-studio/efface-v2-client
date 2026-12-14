import * as marks from "@/lib/stackMarks";

export const dynamic = "force-static";

/** Near-black brand colours vanish on the dark surface; those marks go light. */
const isDark = (hex: string): boolean => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.25;
};

// All IDs, paths and colours come from the local icon set.
export function GET() {
  const paths = Object.entries(marks).map(([id, { path, hex }]) => {
    const fill = isDark(hex) ? "#f6f6f7" : `#${hex}`;
    return `<path id="${id}" fill="${fill}" d="${path}"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><defs>${paths.join("")}</defs></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
