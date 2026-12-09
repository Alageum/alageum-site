"use strict";
const { labels, types, uidFor } = require("./site-editor");
const { UID: NEWS } = require("./news");

const layouts = {
  news: [["title"], ["summary"], ["body"], ["cover", "publication_date"], ["cover_alt", "topic"], ["translations"], ["seo_title", "seo_description"]],
  locations: [["title", "category"], ["short_name", "position"], ["city", "address"], ["phone", "email"], ["map_url", "link"], ["description"], ["region", "latitude", "longitude"], ["translations"]],
  documents: [["title", "group"], ["file_url"], ["description"], ["position"], ["translations"]],
  history: [["title"], ["period", "planned", "position"], ["description"], ["photo", "link"], ["translations"]],
  activities: [["title", "position"], ["description"], ["photo", "link"], ["translations"]],
  awards: [["title", "group"], ["year", "position"], ["description"], ["photo"], ["translations"]],
  "catalog-groups": [["title", "position"], ["description"], ["subsections"], ["translations"]],
};
const hints = {
  position: "Меньшее число выводит карточку выше. Можно оставить как есть.",
  translations: "Добавьте перевод и выберите язык. Изменения появятся на сайте после публикации записи.",
  map_url: "Скопируйте ссылку на организацию из 2ГИС.",
  region: "Для города, которого ещё нет на карте. Для существующих городов координаты уже заданы.",
  file_url: "Укажите ссылку на загруженный PDF, ZIP, Word или Excel.",
};

function formConfiguration(configuration, rows, list, baseLabels = labels, mainField = "title") {
  const metadatas = { ...configuration.metadatas };
  for (const field of rows.flat()) {
    const current = metadatas[field];
    if (!current) continue;
    const label = baseLabels[field] || labels[field];
    metadatas[field] = {
      ...current,
      edit: { ...current.edit, label, description: hints[field] || current.edit.description },
      list: { ...current.list, label },
    };
  }
  const edit = rows.map(row => row.map(name => ({ name, size: 12 / row.length })));
  return {
    ...configuration,
    settings: { ...configuration.settings, mainField },
    metadatas,
    layouts: { ...configuration.layouts, edit, ...(list ? { list } : {}) },
  };
}

async function configureEditorialForms(strapi) {
  const store = strapi.store({ type: "plugin", name: "alageum-editorial" });
  if (await store.get({ key: "editorial-forms-v2" })) return;
  const contentTypes = strapi.plugin("content-manager").service("content-types");
  await Promise.all(Object.entries(layouts).map(async ([section, rows]) => {
    const uid = section === "news" ? NEWS : uidFor(section);
    const type = contentTypes.findContentType(uid);
    const configuration = await contentTypes.findConfiguration(type);
    const columns = { news: ["title", "publication_date", "topic"], locations: ["title", "category", "city"], documents: ["title", "group"], history: ["title", "period"], awards: ["title", "group"] };
    await contentTypes.updateConfiguration(type, formConfiguration(configuration, rows, columns[section] || ["title", "position"], section === "news" ? { ...labels, title: "Заголовок", translations: "Переводы новости" } : labels));
  }));
  const components = strapi.plugin("content-manager").service("components");
  const componentLayouts = {
    "editorial.news-translation": [["language"], ["title"], ["summary"], ["body"], ["topic", "cover_alt"], ["seo_title", "seo_description"]],
    "editorial.site-translation": [["language"], ["title"], ["description"], ["address"]],
    "editorial.catalog-menu-link": [["target"], ["title"]],
  };
  for (const [uid, rows] of Object.entries(componentLayouts)) {
    const component = components.findComponent(uid);
    const configuration = await components.findConfiguration(component);
    await components.updateConfiguration(component, formConfiguration(configuration, rows, undefined, labels, uid.endsWith("translation") ? "language" : "title"));
  }
  await store.set({ key: "editorial-forms-v2", value: true });
}

module.exports = { configureEditorialForms };
