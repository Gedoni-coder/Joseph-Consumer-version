import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { createServer } from "vite";

// Render the same pages as the development app, without a client bundle or session.
const pages = {
  "/privacy": ["Privacy policy", "How JOSEPH uses your data, handles WhatsApp purchases and lets you delete your account."],
  "/terms": ["Terms of use", "Read the terms for using JOSEPH’s planning tools and spending estimates."],
  "/support": ["Support", "Get help with your JOSEPH account, purchases, password or data requests."],
  "/security": ["Security", "Learn how JOSEPH protects your account and how to report a security concern."],
};
const template = await readFile("dist/index.html", "utf8");
const vite = await createServer({
  appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { LegalPage, LEGAL_PATHS } = await vite.ssrLoadModule("/src/Legal.tsx");
  for (const path of LEGAL_PATHS) {
    const [name, description] = pages[path];
    const dom = new JSDOM(template);
    const doc = dom.window.document;
    doc.title = name + " — JOSEPH AI";
    doc.querySelector('meta[property="og:title"]').content = doc.title;
    doc.querySelector('meta[property="og:description"]').content = description;
    doc.querySelector('meta[name="description"]').content = description;
    doc.querySelectorAll("script, noscript, link[rel=modulepreload]").forEach(el => el.remove());
    doc.getElementById("root").innerHTML = renderToStaticMarkup(createElement(LegalPage, { path }));
    if (!doc.querySelector("article h1") || !doc.querySelector('link[rel="stylesheet"]'))
      throw new Error("Incomplete public page " + path);
    await writeFile("dist" + path + ".html", dom.serialize());
    dom.window.close();
  }
} finally {
  await vite.close();
}

// SR
