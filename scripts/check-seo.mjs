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

  async function checkRedirect(path, destination) {
    const response = await read(path, 308);
    const location = response.headers.get("location");
    assert.ok(location, path + " missing redirect");
    assert.equal(new URL(location, base).href, new URL(destination, base).href, path);
    await response.body?.cancel();
  }

  // Check the first response only. CI never follows external links to the shop.
  for (const path of ["/terms", "/privacy", "/apply"]) {
    for (const prefix of ["", "/en"]) {
      const route = prefix + path;
      await checkRedirect(route, "https://shop.efface.dev" + route);
    }
  }
  for (const path of [...paths, "/policies"]) {
    await checkRedirect("/en" + path, path || "/");
  }

  const robots = await (await read("/robots.txt")).text();
  assert.ok(robots.includes("Sitemap: " + absolute("/sitemap.xml")));
  assert.doesNotMatch(robots, /User-agent:\s*\*\s+Disallow:\s*\/\s*$/im);
  const xml = await (await read("/sitemap.xml")).text();
  assert.ok(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
  const rows = Array.from(xml.matchAll(/<url>([\s\S]+?)<\/url>/g), ([, row]) => row);
  assert.equal(rows.length, paths.length * 2);
  const titles = new Set();
  const descriptions = new Set();
  const images = new Set();
  const marks = await read("/stack/marks.svg");
  assert.match(marks.headers.get("content-type"), /^image\/svg\+xml/);
  assert.match(marks.headers.get("x-robots-tag") || "", /noindex/);
  const markIds = new Set(tags(await marks.text(), "path").map((tag) => tag.id));

  for (const [lang, prefix] of [["ko", "/ko"], ["en", ""]]) {
    for (const path of [...paths, "/policies"]) {
      const route = prefix + path || "/";
      const canonical = absolute(route);
      const response = await read(route);
      const html = await response.text();
      const head = html.split("</head>")[0];
      const links = tags(head, "link");
      for (const icon of ["/favicon.ico", "/icon.svg", "/icon-192.png", "/apple-touch-icon.png"]) {
        const rel = icon === "/apple-touch-icon.png" ? "apple-touch-icon" : "icon";
        const link = links.find((item) => item.rel === rel && item.href.split("?")[0] === icon);
        assert.ok(link, route + " missing " + icon);
        images.add(link.href);
      }
      const meta = tags(head, "meta");
      const field = (key) => meta.find((tag) => (tag.name || tag.property) === key)?.content;
      assert.equal(tags(head, "html")[0]?.lang, lang, route);
      const canonicals = links.filter((link) => link.rel === "canonical");
      assert.deepEqual(canonicals.map((link) => new URL(link.href).href), [canonical]);
      checkAlternates(links, path);
      assert.equal(new URL(field("og:url")).href, canonical);
      assert.equal(field("og:locale"), lang === "ko" ? "ko_KR" : "en_US");
      assert.equal(field("twitter:card"), "summary_large_image");
      assert.equal(field("twitter:image"), field("og:image"));
      const preview = new URL(field("og:image"));
      assert.equal(preview.origin, site.origin);
      images.add(preview.pathname + preview.search);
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
      const symbols = tags(html, "use").filter((tag) => tag.href?.startsWith("/stack/marks.svg#"));
      assert.ok(symbols.length, "Missing technical logos on " + route);
      for (const symbol of symbols) {
        assert.ok(markIds.has(symbol.href.split("#")[1]), route + " missing " + symbol.href);
      }
      const pageImages = tags(html, "img");
      for (const img of pageImages) {
        if (!/^\/(stack|work\/rooti\/clients|about\/career)\//.test(img.src)) continue;
        assert.ok(Number(img.width) > 0 && Number(img.height) > 0, route + " unsized " + img.src);
        images.add(img.src);
      }
      if (path) {
        const listed = Array.from(row.matchAll(/<image:loc>([^<]+)<\/image:loc>/g), ([, url]) => url);
        const photos = pageImages.filter((img) => img.src && img.alt);
        const displayed = photos.map((img) => absolute(img.src));
        const expected = path === "/jiwan-seo" ? [find("Person").image] : page.mainEntity.image;
        assert.deepEqual(listed, expected, "Sitemap images for " + route);
        assert.equal(new Set(listed).size, listed.length);
        if (work.includes(path)) {
          const priority = photos.filter((img) => img.fetchpriority === "high");
          assert.deepEqual(priority.map((img) => absolute(img.src)), [listed[0]], "Lead image for " + route);
          assert.equal(priority[0].loading, "eager", route);
        }
        for (const url of listed) {
          const image = new URL(url);
          assert.equal(image.origin, site.origin);
          assert.ok(displayed.includes(url), route + " missing image " + url);
          images.add(image.pathname + image.search);
        }
      }
      const hrefs = tags(html, "a").map((link) => link.href);
      if (!path) {
        const priority = pageImages.filter((img) => img.fetchpriority === "high");
        assert.ok(!priority.some((img) => img.src?.startsWith("/work/")), "Unexpected project preload on " + route);
        assert.ok(hrefs.includes("/") && hrefs.includes("/ko"), "Language links for " + lang);
        assert.equal(find("WebSite").url, site.href);
        assert.equal(find("Organization").founder["@id"], find("Person")["@id"]);
        assert.deepEqual(page.hasPart.map((part) => part.url), work.map((item) => absolute(prefix + item)));
        for (const item of [...work, "/jiwan-seo"]) assert.ok(hrefs.includes(prefix + item), item);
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
  // Test the exact URLs in the page, including versioned CDN cache keys.
  for (const path of images) {
    const response = await read(path);
    assert.match(response.headers.get("content-type"), /^image\//);
    assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex/i, path);
    const image = Buffer.from(await response.arrayBuffer());
    assert.ok(image.byteLength, path);
    if (path.startsWith("/apple-touch-icon.png") || path.startsWith("/icon-192.png")) {
      const size = path.startsWith("/apple") ? 180 : 192;
      assert.equal(image.readUInt32BE(16), size, path);
      assert.equal(image.readUInt32BE(20), size, path);
    }
  }
  // Report the optional fallback separately when no page advertises it.
  if (!images.has("/apple-touch-icon.png")) {
    const fallback = await fetch(new URL("/apple-touch-icon.png", base), {
      method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(20000),
    });
    if (fallback.ok) assert.match(fallback.headers.get("content-type"), /^image\/png/);
    else console.warn("Unversioned /apple-touch-icon.png returned HTTP " + fallback.status);
  }
  const ico = Buffer.from(await (await read("/favicon.ico")).arrayBuffer());
  assert.equal(ico.readUInt16LE(0), 0); // Reserved
  assert.equal(ico.readUInt16LE(2), 1); // Icon
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16]);
  for (const size of [16, 24, 32, 48, 64]) assert.ok(sizes.includes(size));
  console.log("SEO checks passed for " + rows.length + " indexable URLs, redirects, policies, images and icons.");
}

const { base, child } = process.argv[2] ? { base: process.argv[2] } : await localSite();
try {
  await audit(base);
} finally {
  child?.kill();
}
