"use strict";

const { randomBytes } = require("node:crypto");
const { AppError } = require("./errors");
const { safeUrl, slugValid } = require("./pages");
const { coverDto } = require("./news");
const { editorialMiddleware } = require("./page-editorial");
const catalogSections = new Set(require("../admin/catalog-subsections.json").map(item => item.target));

const types = {
  locations: "location",
  documents: "resource",
  history: "milestone",
  activities: "activity",
  awards: "award",
  "catalog-groups": "catalog-group",
};
const uidFor = key => `api::site-editor.site-${types[key]}`;
const labels = {
  title: "Название", position: "Порядок в списке", category: "Категория", short_name: "Короткое название на карте",
  city: "Город", address: "Адрес", phone: "Телефон", email: "Электронная почта", map_url: "Ссылка на 2ГИС",
  region: "Область", latitude: "Широта", longitude: "Долгота",
  link: "Ссылка на сайте", description: "Описание", translations: "Переводы", group: "Раздел", file_url: "Ссылка на файл",
  period: "Год или период", planned: "Отметить как план", photo: "Фотография", year: "Год вручения",
  subsections: "Подразделы", target: "Адрес подраздела в каталоге", language: "Язык", body: "Текст новости",
  summary: "Короткий анонс", topic: "Тема", publication_date: "Дата публикации", cover: "Обложка",
  cover_alt: "Описание обложки", seo_title: "Заголовок для поисковых систем", seo_description: "Описание для поисковых систем",
};
const copyKeys = ["title", "description", "address"];
const languageCodes = { ru: "RU", kk: "KZ", en: "EN", zh: "CN", uz: "UZ" };
const safeLink = link => !link || (safeUrl(link) && (link.startsWith("/") || link.startsWith("https://")));
const documentUrl = url => safeLink(url) && (
  /^\/documents\//.test(url) || /^\/api\/v1\/site-editor\/files\/[a-f0-9]{64}\.(?:pdf|zip|docx|xlsx)$/.test(url) ||
  /^https:\/\/[^\s]+\.(?:pdf|zip|docx?|xlsx?)(?:\?[^\s]*)?$/i.test(url)
);
function fieldsFor(strapi, key) {
  return Object.keys(strapi.contentType(uidFor(key)).attributes).filter(field => Object.hasOwn(labels, field) || field === "slug");
}

function prepareEditor(strapi) {
  for (const key of Object.keys(types)) {
    const uid = uidFor(key);
    const fields = fieldsFor(strapi, key);
    const attributes = strapi.contentType(uid).attributes;
    const populate = Object.fromEntries(fields.filter(field => ["media", "component"].includes(attributes[field].type)).map(field => [field, true]));
    const validate = values => validateEntry(key, values);
    strapi.documents.use(editorialMiddleware(strapi, undefined, {
      uid, fields, entity: `site-${types[key]}`, populate, validate,
      validatePersisted(values) {
        validate(values);
        if (values.photo) coverDto(values.photo, null);
      },
      async prepare(context) {
        if (context.action === "create" && !context.params.data.slug) context.params.data.slug = `${types[key]}-${randomBytes(8).toString("hex")}`;
      },
    }));
  }
}

function validateEntry(key, item) {
  if (!slugValid(item.slug) || typeof item.title !== "string" || !item.title.trim()) throw new Error("Укажите название.");
  for (const field of ["link", "map_url"]) if (!safeLink(item[field])) throw new Error("Укажите ссылку на сайт или используйте HTTPS.");
  if (key === "documents" && (typeof item.file_url !== "string" || !documentUrl(item.file_url))) throw new Error("Укажите ссылку на PDF, ZIP, документ Word или Excel.");
  if (key === "locations" && (item.latitude != null || item.longitude != null) &&
      (!item.city || !item.region || item.latitude == null || item.longitude == null))
    throw new Error("Для точки нового города укажите город, область, широту и долготу.");
  if (key === "catalog-groups") {
    const targets = new Set();
    for (const link of item.subsections || []) {
      if (!catalogSections.has(link.target) || targets.has(link.target))
        throw new Error("В каждом подразделе нужен отдельный адрес из каталога оборудования.");
      targets.add(link.target);
    }
  }
  const languages = new Set(["RU"]);
  for (const translation of item.translations || []) {
    if (languages.has(translation.language)) throw new Error("У каждого перевода должен быть свой язык.");
    languages.add(translation.language);
  }
  return item;
}

function publicEntry(row, fields, locale) {
  const translation = row.translations?.find(item => item.language === languageCodes[locale]);
  return {
    ...Object.fromEntries(fields.filter(key => !["photo", "translations", "subsections"].includes(key)).map(key => [key, row[key] ?? null])),
    ...Object.fromEntries(copyKeys.filter(key => fields.includes(key) && translation?.[key]).map(key => [key, translation[key]])),
    ...(fields.includes("photo") ? { photo: coverDto(row.photo, row.title) } : {}),
    ...(fields.includes("subsections") ? { subsections: row.subsections.map(({ title, target }) => ({ title, target })) } : {}),
  };
}

async function listPublished(strapi, ctx) {
  const { section } = ctx.params;
  if (!Object.hasOwn(types, section)) throw new AppError("site_section_not_found", "Section not found", 404);
  const query = new URLSearchParams(ctx.querystring);
  const locale = query.get("locale") ?? "ru";
  if (!Object.hasOwn(languageCodes, locale) || [...query.keys()].some(key => key !== "locale") || query.getAll("locale").length > 1)
    throw new AppError("invalid_locale", "Invalid locale", 400);
  const uid = uidFor(section);
  const fields = fieldsFor(strapi, section);
  const attributes = strapi.contentType(uid).attributes;
  const relations = fields.filter(field => ["media", "component"].includes(attributes[field].type));
  const rows = await strapi.documents(uid).findMany({
    status: "published", fields: fields.filter(field => !relations.includes(field)), populate: relations,
    sort: ["position:asc", "title:asc", "slug:asc"], limit: 500,
  });
  if (!rows.length && !(await strapi.store({ type: "plugin", name: "alageum-editorial" }).get({ key: `seeded-${section}` })))
    throw new AppError("site_section_not_initialized", "Section has not been initialized", 404);
  ctx.body = { data: rows.map(row => publicEntry(row, fields, locale)) };
}

module.exports = { types, uidFor, labels, prepareEditor, listPublished, validateEntry };
