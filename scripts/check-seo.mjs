// Run after next build. Pass a base URL to check a running deployment instead.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";

const site = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://efface.dev");
const work = ["hwaso", "rooti", "hinest"].map((key) => "/work/" + key);
const paths = ["", ...work, "/jiwan-seo"];
const languages = { ko: "/ko", en: "", "x-default": "" };
const absolute = (path) => new URL(path || "/", site).href;

async function localSite() {
  const socket = createServer().listen(0, "localhost");
  await once(socket, "listening");
  const { port } = socket.address();
  socket.close();
  await once(socket, "close");
  const base = "http://localhost:" + port;
  const child = spawn(process.execPath, [
    "node_modules/next/dist/bin/next", "start", "--hostname", "localhost", "--port", String(port),
  ], { stdio: "inherit" });
  process.on("exit", () => { if (!child.killed) child.kill(); });
  for (let retry = 0; retry < 100 && child.exitCode === null; retry++) {
    const response = await fetch(base + "/robots.txt").catch(() => null);
    if (response) {
      await response.body?.cancel();
      return { base, child };
    }
    await delay(150);
  }
  child.kill();
  throw new Error("Next.js failed to start. Run npm run build first.");
}

// Read the attributes of Next's generated tags without running browser scripts.
function tags(markup, tag) {
  return Array.from(markup.matchAll(new RegExp("<" + tag + "\\s[^>]*>", "gi")), ([text]) =>
    Object.fromEntries(Array.from(text.matchAll(/([\w:-]+)="([^"]*)"/g),
      ([, key, value]) => [key.toLowerCase(), value]))
  );
}

function checkAlternates(links, path) {
  const alternates = links.filter((link) => link.rel === "alternate" && link.hreflang);
  assert.equal(alternates.length, 3);
  for (const [language, prefix] of Object.entries(languages)) {
    const link = alternates.find((item) => item.hreflang === language);
    assert.equal(new URL(link.href).href, absolute(prefix + path), language + " " + path);
  }
}

async function audit(base) {
  async function read(path, status = 200) {
    const response = await fetch(new URL(path || "/", base), {
      redirect: "manual", signal: AbortSignal.timeout(20000),
    });
    assert.equal(response.status, status, path + " HTTP " + response.status);
    return response;
  }

  const robots = await (await read("/robots.txt")).text();
  assert.ok(robots.includes("Sitemap: " + absolute("/sitemap.xml")));
  assert.doesNotMatch(robots, /User-agent:\s*\*\s+Disallow:\s*\/\s*$/im);
  const xml = await (await read("/sitemap.xml")).text();
  const rows = Array.from(xml.matchAll(/<url>([\s\S]+?)<\/url>/g), ([, row]) => row);
  assert.equal(rows.length, paths.length * 2);
  const titles = new Set();
  const descriptions = new Set();

  for (const [lang, prefix] of [["ko", "/ko"], ["en", ""]]) {
    for (const path of [...paths, "/policies"]) {
      const route = prefix + path || "/";
      const canonical = absolute(route);
      const response = await read(route);
      const html = await response.text();
      const head = html.split("</head>")[0];
      const links = tags(head, "link");
      const meta = tags(head, "meta");
      const field = (key) => meta.find((tag) => (tag.name || tag.property) === key)?.content;
      assert.equal(tags(head, "html")[0]?.lang, lang, route);
      const canonicals = links.filter((link) => link.rel === "canonical");
      assert.deepEqual(canonicals.map((link) => new URL(link.href).href), [canonical]);
      checkAlternates(links, path);
      assert.equal(new URL(field("og:url")).href, canonical);
      assert.equal(field("og:locale"), lang === "ko" ? "ko_KR" : "en_US");
      assert.equal(field("twitter:card"), "summary_large_image");
      if (path === "/policies") {
        assert.match(field("robots"), /\bnoindex\b/);
        continue;
      }

      const row = rows.find((entry) => entry.includes("<loc>" + canonical + "</loc>"));
      assert.ok(row, "Missing sitemap entry for " + canonical);
      checkAlternates(tags(row, "xhtml:link"), path);
      assert.match(field("robots"), /\bindex\b/);
      assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex/i);
      assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, route);
      const title = head.match(/<title>(.+?)<\/title>/)?.[1];
      assert.ok(title && field("description"), route);
      assert.equal(field("og:title"), title);
      assert.equal(field("og:description"), field("description"));
      assert.equal(field("twitter:title"), title);
      assert.equal(field("twitter:description"), field("description"));
      titles.add(title);
      descriptions.add(field("description"));

      const json = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
      assert.ok(json, "Missing structured data for " + route);
      const graph = JSON.parse(json)["@graph"];
      const find = (type) => graph.find((entity) => entity["@type"] === type);
      const page = find(path === "/jiwan-seo" ? "ProfilePage" : "WebPage");
      assert.equal(page.url, canonical);
      assert.equal(page.inLanguage, lang);
      const hrefs = tags(html, "a").map((link) => link.href);
      if (!path) {
        assert.ok(hrefs.includes("/") && hrefs.includes("/ko"), "Language links for " + lang);
        assert.equal(find("WebSite").url, site.href);
        assert.equal(find("Organization").founder["@id"], find("Person")["@id"]);
        assert.deepEqual(page.hasPart.map((part) => part.url), work.map((item) => absolute(prefix + item)));
        for (const item of [...work, "/jiwan-seo"]) assert.ok(hrefs.includes(prefix + item), item);
        for (const icon of ["/favicon.ico", "/icon.svg", "/icon-192.png", "/apple-touch-icon.png"]) {
          assert.ok(links.some((link) => link.rel.endsWith("icon") && link.href.split("?")[0] === icon), icon);
        }
      } else if (path === "/jiwan-seo") {
        assert.ok(hrefs.includes((prefix || "/") + "#about"));
        assert.equal(page.mainEntity["@id"], find("Person")["@id"]);
        assert.equal(find("Person").name, lang === "ko" ? "서지완" : "Jiwan SEO");
      } else {
        assert.ok(hrefs.includes((prefix || "/") + "#work"));
        assert.equal(page.mainEntity["@type"], "CreativeWork");
        assert.ok(page.mainEntity.name && page.mainEntity.image.length);
      }
    }
  }
  assert.equal(titles.size, rows.length);
  assert.equal(descriptions.size, rows.length);
  for (const path of ["/build-source.json", "/build-source/package.json"]) {
    const response = await read(path);
    assert.match(response.headers.get("x-robots-tag"), /noindex/i);
    await response.body?.cancel();
  }
  for (const path of ["/icon.svg", "/icon-192.png", "/apple-touch-icon.png", "/og.jpg?v=2"]) {
    const response = await read(path);
    assert.match(response.headers.get("content-type"), /^image\//);
    assert.ok((await response.arrayBuffer()).byteLength);
  }
  const ico = Buffer.from(await (await read("/favicon.ico")).arrayBuffer());
  assert.equal(ico.readUInt16LE(0), 0); // Reserved
  assert.equal(ico.readUInt16LE(2), 1); // Icon
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16]);
  for (const size of [16, 24, 32, 48, 64]) assert.ok(sizes.includes(size));
  console.log("SEO checks passed for " + rows.length + " indexable URLs, policies, source headers and icons.");
}

const { base, child } = process.argv[2] ? { base: process.argv[2] } : await localSite();
try {
  await audit(base);
} finally {
  child?.kill();
}
