// Pretendard 1.3.9 advertises Han characters (including 所 in 畫所) that none
// of its WOFF2 subsets contain. Skip those ranges so the existing system
// fallback is used directly, without fetching an unrelated Korean subset.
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
        return parseInt(match[1], 16) < 0x4e00 || parseInt(match[2] ?? match[1], 16) > 0x9fff;
      });
      decl.value = ranges.join(",");
    });
  },
};

export default { plugins: ["@tailwindcss/postcss", pretendardCoverage] };
