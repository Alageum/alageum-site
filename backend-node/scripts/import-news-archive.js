"use strict";

const { readFileSync, readdirSync } = require("node:fs");
const { dirname, join, resolve } = require("node:path");
const { UID, validateNews, validatePersisted } = require("../src/domain/news");
const { safeUrl, slugValid } = require("../src/domain/pages");

const archiveDir = resolve(__dirname, "../../frontend/lib/public/materials");
const prefix = "ru-novosti-";
const text = value => ({ type: "text", text: value });
const paragraph = value => ({ type: "paragraph", children: [text(value)] });
function link(label, url) {
  const address = encodeURI(decodeURI(url));
  if (!safeUrl(address)) throw new Error("Invalid archived article link");
  return { type: "paragraph", children: [{ type: "link", url: address, children: [text(label)] }] };
}
function convert(block) {
  switch (block.type) {
    case "paragraph": return [paragraph(block.text)];
    case "heading": return [{ type: "heading", level: 2, children: [text(block.text)] }];
    case "list": return [{
      type: "list", format: "unordered",
      children: block.items.map(item => ({ type: "list-item", children: [text(item)] })),
    }];
    case "table": return block.rows.map(row => paragraph(row.join(" | ")));
    case "image": return [link(block.alt || "Изображение из публикации", block.src || block.source)];
    default: throw new Error(`Unexpected archive block: ${block.type}`);
  }
}
function readNewsArchive() {
  const entries = readdirSync(archiveDir).filter(file => file.startsWith(prefix) && file.endsWith(".json"));
  const articles = entries.map(file => {
    const item = JSON.parse(readFileSync(join(archiveDir, file), "utf8"));
    const url = new URL(item.url);
    if (item.id !== file.slice(0, -5) || url.origin !== "https://alageum.com" ||
        !/^\/ru\/novosti\/[a-z0-9-]+$/.test(url.pathname) || !item.published)
      throw new Error(`Invalid archive entry: ${file}`);
    const originalSlug = url.pathname.split("/").at(-1);
    const body = item.blocks.flatMap(convert);
    const lead = body.find(block => block.type === "paragraph" && block.children[0]?.type === "text" && block.children[0].text.trim());
    const summary = lead?.children[0].text.trim() || item.title;
    return validateNews({
      slug: slugValid(originalSlug) ? originalSlug : item.id.slice(prefix.length),
      title: item.title,
      locale_code: "ru",
      publication_date: item.published,
      summary: summary.length <= 1200 ? summary : `${summary.slice(0, 1196).trimEnd()}…`,
      body: [
        ...body,
        ...item.attachments.map(({ title, url }) => link(title, url)),
        link("Оригинал публикации", url.href),
      ],
    });
  });
  if (!articles.length || new Set(articles.map(article => article.slug)).size !== articles.length)
    throw new Error("News archive is empty or has duplicate slugs");
  return articles;
}

async function importNews(articles) {
  const root = resolve(__dirname, "..");
  const { createStrapi } = require("@strapi/strapi");
  const app = createStrapi({ appDir: root, distDir: root });
  try {
    await app.load();
    // A separate native document repository is used only in this offline
    // operator command. It is never registered with the HTTP application.
    const core = dirname(require.resolve("@strapi/core"));
    const { createDocumentService } = require(join(core, "services/document-service/index.js"));
    const documents = createDocumentService(app)(UID);
    let emitted = 0, expected = Infinity, finish;
    const flushed = new Promise(resolve => { finish = resolve; });
    const countEvent = ({ uid }) => {
      if (uid === UID && ++emitted >= expected) finish();
    };
    app.eventHub.on("entry.create", countEvent);
    app.eventHub.on("entry.publish", countEvent);
    const result = await app.db.transaction(async ({ trx }) => {
      await trx.raw("SELECT pg_advisory_xact_lock(194711, 20261209)");
      const existing = new Set((await app.db.query(UID).findMany({ select: ["slug"] })).map(row => row.slug));
      let imported = 0;
      for (const article of articles) {
        if (existing.has(article.slug)) continue;
        const published = await documents.create({ data: article, status: "published" });
        validatePersisted(published);
        if (!published.publishedAt) throw new Error(`Could not publish: ${article.slug}`);
        imported++;
      }
      return { source: articles.length, imported, skipped: articles.length - imported };
    });
    // Strapi emits create and publish asynchronously after commit. Let it read
    // the event payloads before closing this process's PostgreSQL pool.
    expected = result.imported * 2;
    if (emitted < expected) {
      let timer;
      const deadline = new Promise(resolve => { timer = setTimeout(resolve, 30000); });
      await Promise.race([flushed, deadline]);
      clearTimeout(timer);
      if (emitted < expected) console.warn("Import committed, but some Strapi events were still pending after 30 seconds");
    }
    return result;
  } finally {
    await app.destroy();
  }
}

async function main(args) {
  if (args.length && (args.length !== 1 || args[0] !== "--apply")) throw new Error("Use --apply to import into DATABASE_URL");
  const articles = readNewsArchive();
  if (!args.length) return { source: articles.length, applied: false };
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL for the intended Strapi instance");
  return importNews(articles);
}

if (require.main === module) main(process.argv.slice(2))
  .then(result => console.log(JSON.stringify(result)))
  .catch(error => { console.error(error.message); process.exitCode = 1; });

module.exports = { readNewsArchive };
