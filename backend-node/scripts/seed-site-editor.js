"use strict";

const { resolve, dirname, join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { uidFor, validateEntry } = require("../src/domain/site-editor");
const { createStrapi } = require("@strapi/strapi");

const project = resolve(__dirname, "..");
const source = file => import(pathToFileURL(resolve(project, "../frontend/lib/public", file)).href);

async function seedRecords() {
  const [
    { enterpriseDirectoryItems },
    { companyHistory, projectStages, enterpriseContacts },
    { activityDirections },
    { trophies, awardDocuments, extraAwards },
    { catalogEquipmentGroups, catalogDirectionById, catalogDirectionHref },
    { designerQuestionnaires, designerCatalogues, transformerQuestionnaireArchive },
  ] = await Promise.all([
    source("enterprise-directory.js"), source("company.js"), source("activity-directions.js"),
    source("award-data.js"), source("catalog-directions.js"), source("designer-questionnaires.js"),
  ]);
  const categories = {
    engineering: "Проектирование", production: "Производственные площадки",
    sales: "Офисы продаж", installation: "Электромонтаж", logistics: "Логистика",
  };
  const awards = [...trophies, ...awardDocuments];
  return {
    locations: [{
      slug: "central-sales", title: "Единый отдел продаж", category: "Единый отдел продаж",
      phone: "+7 771 005 22 22", email: "sales@alageum.com",
    }, ...enterpriseDirectoryItems.map((item, position) => {
      const contact = { ...enterpriseContacts[item.id], ...item.contact };
      return {
        slug: item.id, title: item.title, position, category: categories[item.category], short_name: item.short,
        city: contact.city, address: contact.address, phone: contact.phone, email: contact.email || null,
        map_url: contact.mapHref || item.listingSource || (contact.city && contact.address
          ? `https://2gis.kz/search/${encodeURIComponent(`${contact.city}, ${contact.address}`)}` : null),
        link: item.kind === "office" ? null : item.href, description: item.description,
      };
    })],
    documents: [
      ...designerQuestionnaires.flatMap(({ id, title, files }) => files.map(([name, file], position) => ({
        slug: `${id}-${position + 1}`, title: name, position, group: title, file_url: `/documents/questionnaires/${file}`,
      }))),
      ...designerCatalogues.map((item, position) => ({ slug: `catalogue-${position + 1}`, title: item.title, position, group: "Каталоги и список поставок", file_url: item.href, description: item.description })),
      { slug: "archive-transformers-35-110", title: "Скачать опросные листы 35–110 кВ", group: "Архив опросных листов", file_url: transformerQuestionnaireArchive },
    ],
    history: companyHistory.map((item, position) => ({
      slug: `history-${position + 1}`, title: item.title, position, period: item.year, description: item.events.join("\n\n"), link: item.href, planned: Boolean(item.planned),
    })),
    activities: activityDirections.map((item, position) => ({
      slug: item.id, position, title: item.title, description: projectStages[item.stage]?.text, link: projectStages[item.stage]?.href,
    })),
    awards: [...awards.map(([title, , description], position) => ({
      slug: `award-${position}`, position, title, description, group: position < trophies.length ? "Кубки и награды" : "Дипломы и сертификаты", year: position === 0 ? "2012" : undefined,
    })), ...extraAwards.map((award, position) => ({ ...award, group: "Другие награды", position: awards.length + position }))],
    "catalog-groups": catalogEquipmentGroups.map((group, position) => ({
      slug: group.id, title: group.label, position,
      subsections: group.items.map(item => ({ title: item.label || catalogDirectionById(item.id).title, target: catalogDirectionHref(item.id) })),
    })),
  };
}

async function main(args) {
  if (args.length && (args.length !== 1 || args[0] !== "--apply")) throw new Error("Use --apply to seed the selected Strapi database");
  const sections = await seedRecords();
  for (const [key, records] of Object.entries(sections)) records.forEach(record => validateEntry(key, record));
  if (!args.length) return Object.fromEntries(Object.entries(sections).map(([key, records]) => [key, records.length]));
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL for the intended Strapi instance");
  const app = createStrapi({ appDir: project, distDir: project });
  try {
    await app.load();
    // Offline migration uses a separate repository; web requests always
    // go through the role-checked Content Manager document service.
    const core = dirname(require.resolve("@strapi/core"));
    const { createDocumentService } = require(join(core, "services/document-service/index.js"));
    const documents = createDocumentService(app);
    const tracked = new Set(Object.keys(sections).map(uidFor));
    let emitted = 0;
    const count = event => { if (tracked.has(event.uid)) emitted++; };
    app.eventHub.on("entry.create", count);
    app.eventHub.on("entry.publish", count);
    const report = await app.db.transaction(async ({ trx }) => {
      await trx.raw("SELECT pg_advisory_xact_lock(194711, 20261210)");
      const store = app.store({ type: "plugin", name: "alageum-editorial" });
      const result = {};
      for (const [key, records] of Object.entries(sections)) {
        const uid = uidFor(key);
        const existing = new Set((await app.db.query(uid).findMany({ select: ["slug"] })).map(item => item.slug));
        let imported = 0;
        for (const record of records) {
          if (existing.has(record.slug)) continue;
          const created = await documents(uid).create({ data: record, status: "published" });
          if (!created.publishedAt) throw new Error(`Could not publish ${record.slug}`);
          imported++;
        }
        await store.set({ key: `seeded-${key}`, value: true });
        result[key] = { imported, skipped: records.length - imported };
      }
      return result;
    });
    const expected = Object.values(report).reduce((total, item) => total + 2 * item.imported, 0);
    for (let check = 0; emitted < expected && check < 300; check++)
      await new Promise(resolve => setTimeout(resolve, 100));
    return report;
  } finally {
    await app.destroy();
  }
}

main(process.argv.slice(2)).then(result => console.log(JSON.stringify(result))).catch(error => {
  console.error(error); process.exitCode = 1;
});
