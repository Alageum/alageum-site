"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { UID, FIELDS, requestOptions, validateNews, coverDto, dto, getNews, listNews } = require("../src/domain/news");
const fixture = () => ({ slug: "factory-news", title: "Factory news", locale_code: "ru", summary: "Published summary", body: [{ type: "paragraph", children: [{ type: "text", text: "Article body" }] }], publishedAt: "2026-10-19T00:00:00.000Z", updatedAt: "2026-10-19T00:00:00.000Z", cover: null });
test("news query cannot select drafts, relations, arbitrary sort or unbounded pagination", () => {
  assert.deepEqual(requestOptions({ method: "GET", querystring: "locale=en&page=2&page_size=3" }), { locale: "en", page: 2, pageSize: 3 });
  assert.equal(requestOptions({ method: "GET", querystring: "q=+factory+" }).search, "factory");
  for (const querystring of ["q=x&q=y", "q=a%00b", `q=${"a".repeat(121)}`]) assert.throws(() => requestOptions({ method: "GET", querystring }), error => error.status === 400);
  for (const querystring of ["status=draft", "populate=*", "filters[slug]=x", "page=0", "page=1&page=2", "page_size=51", "page=10001", "locale=RU"]) assert.throws(() => requestOptions({ method: "GET", querystring }), error => error.status === 400);
});
test("news body uses bounded safe Blocks and cover only admits local raster Media Library records", () => {
  validateNews(fixture());
  assert.throws(() => validateNews({ ...fixture(), summary: "" }));
  assert.throws(() => validateNews({ ...fixture(), publication_date: "2026-02-31" }));
  assert.throws(() => validateNews({ ...fixture(), body: [{ type: "image", image: { url: "https://evil.example" } }] }));
  const cover = { provider: "local", url: "/uploads/image_123.png", mime: "image/png", width: 20, height: 10 };
  assert.deepEqual(coverDto(cover, "Cover"), { url: cover.url, alt: "Cover", width: 20, height: 10 });
  for (const change of [{ provider: "remote" }, { url: "https://evil.example/x.png" }, { url: "/uploads/../x.png" }, { mime: "image/svg+xml" }, { width: 0 }]) assert.throws(() => coverDto({ ...cover, ...change }));
});
test("public news list and detail select published exact-locale records and strip admin metadata", async () => {
  const selections = [], row = { ...fixture(), secret: "private", createdBy: { email: "private" } };
  const strapi = { documents(uid) { assert.equal(uid, UID); return { async findMany(options) { selections.push(options); return [row]; }, async count(options) { selections.push(options); return 1; }, async findFirst(options) { selections.push(options); return row; } }; } };
  const list = { method: "GET", querystring: "locale=ru&page_size=3&q=factory" };
  await listNews(strapi, list); assert.equal(list.body.pagination.total, 1); assert.equal(list.body.data[0].body, undefined); assert.equal(list.body.data[0].secret, undefined);
  assert.deepEqual(selections.map(item => item.filters.$or), [selections[0].filters.$or, selections[0].filters.$or]);
  assert.deepEqual(selections[0].filters.$or[0].$and[1].$or[0], { title: { $containsi: "factory" } });
  const detail = { method: "GET", params: { slug: row.slug }, querystring: "" }; await getNews(strapi, detail); assert.deepEqual(detail.body.body, row.body); assert.equal(detail.body.createdBy, undefined);
  assert.ok(selections.every(item => item.status === "published"));
  assert.equal(selections[2].filters.$or[0].locale_code, "ru");
  row.publishedAt = null; await assert.rejects(() => getNews(strapi, detail), /Unpublished/);
});
test("News is visible in native Content Manager with draft/publish and no generic write API", async () => {
  const schema = require("../src/api/news-article/content-types/news-article/schema.json");
  assert.equal(schema.options.draftAndPublish, true); assert.equal(schema.attributes.cover.type, "media");
  const routes = require("../src/api/news-article/routes/news-article").routes; assert.equal(routes.length, 2); assert.ok(routes.every(route => route.method === "GET"));
  assert.deepEqual(Object.keys(schema.attributes).sort(), [...FIELDS].sort());
  const { isPageBodyField } = await import("../src/admin/page-editor-options.mjs"); assert.equal(isPageBodyField(UID, "body"), true);
});
test("a translated publication shares its slug and date and returns only the requested copy", () => {
  const english = { language: "EN", title: "Translated", summary: "Summary", body: [] };
  const article = { ...fixture(), translations: [english] };
  const translated = dto(article, true, "en");
  assert.equal(translated.slug, article.slug);
  assert.equal(translated.title, english.title);
  assert.equal(translated.locale_code, "en");
  assert.equal(translated.date, dto(article, true, "ru").date);
  assert.equal(translated.translations, undefined);
  assert.throws(() => dto(article, false, "kk"), /translation not found/);
  assert.throws(() => validateNews({ ...article, translations: [english, english] }), /язык/);
});
