// Pretendard 1.3.9 advertises Han characters (所 in 畫所) and parenthesized
// Hangul (㈔ in the profile) absent from its WOFF2 files. Skip their ranges
// to use the same system fallback without an extra download. Keep ㈜ (321C).
const pretendardCoverage = {
  postcssPlugin: "pretendard-coverage",
  OnceExit(root) {
    root.walkDecls("unicode-range", (decl) => {
      const isSubset = decl.parent.nodes.some(
        (node) => node.prop === "src" && node.value.includes("PretendardVariable.subset.")
      );
      if (!isSubset) return;
      const ranges = decl.value.split(",").filter((part) => {
        const match = part.trim().match(/^U\+([\da-f]+)(?:-([\da-f]+))?$/i);
        if (!match) return true;
        const start = parseInt(match[1], 16);
        const end = parseInt(match[2] ?? match[1], 16);
        return !(start >= 0x3200 && end <= 0x321b) && !(start >= 0x4e00 && end <= 0x9fff);
      });
      decl.value = ranges.join(",");
    });
  },
};

export default { plugins: ["@tailwindcss/postcss", pretendardCoverage] };
