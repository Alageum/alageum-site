import React, { useEffect, useId, useRef, useState } from "react";
import { useAuth, useFetchClient } from "@strapi/strapi/admin";
import { useSearchParams } from "react-router-dom";
import "./catalog.css";
import Specifications, { SpecField } from "./Specifications";
import Media from "./Media";
import { createSpecsDraft, serializeSpecsDraft, validationErrors } from "../spec-draft.mjs";
import { createMediaDraft, mediaPatch } from "../media-draft.mjs";
import { errorMessage, accountKey, mutationOptions, acceptMutationResponse } from "../client-guards.mjs";

const ROOT = "/alageum-catalog";
const LOCALES = [["ru", "RU"], ["kk", "KZ"], ["en", "EN"], ["zh", "CN"], ["uz", "UZ"]];
const nameOf = (p) => p.translations?.ru?.name || Object.values(p.translations || {}).find((t) => t.name)?.name || p.public_key;

function Field({ label, children }) {
  const id = useId();
  return <div className="alageum-field"><label htmlFor={id}>{label}</label>{React.cloneElement(children, { id })}</div>;
}

function Editor({ id, categories, token, onClose, onSaved }) {
  const { get, post, put } = useFetchClient();
  const [product, setProduct] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [specDraft, setSpecDraft] = useState(null);
  const [specDirty, setSpecDirty] = useState(false);
  const [mediaDraft, setMediaDraft] = useState([]);
  const [mediaDirty, setMediaDirty] = useState(false);
  const [mediaOptions, setMediaOptions] = useState(null);
  const [mediaOptionsError, setMediaOptionsError] = useState("");
  const [mediaOptionsLoading, setMediaOptionsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [language, setLanguage] = useState("ru");
  const active = useRef(true);
  const inFlight = useRef(false);
  const loadGeneration = useRef(0);
  const isNew = id === "new";
  const populate = (p) => {
    setProduct(p);
    setSpecDraft(createSpecsDraft(p.specs));
    setSpecDirty(false);
    setMediaDraft(createMediaDraft(p.media));
    setMediaDirty(false);
    setFieldErrors({});
    setForm({ ...p, translations: structuredClone(p.translations), price: p.price ?? "", currency: p.currency ?? "KZT", sku: p.sku ?? "" });
  };
  async function loadMediaOptions(p, generation) {
    setMediaOptions(null);
    setMediaOptionsError("");
    setMediaOptionsLoading(true);
    try {
      const { data } = await get(`${ROOT}/products/${p.id}/media-options`);
      if (!active.current || generation !== loadGeneration.current) return;
      if (data.product_id !== p.id || data.version !== p.version) throw new Error("The product changed while image choices were loading.");
      setMediaOptions(data);
    } catch (e) {
      if (active.current && generation === loadGeneration.current) setMediaOptionsError(errorMessage(e));
    } finally {
      if (active.current && generation === loadGeneration.current) setMediaOptionsLoading(false);
    }
  }
  async function load() {
    const generation = ++loadGeneration.current;
    setError("");
    setNotice("");
    setFieldErrors({});
    setMediaOptions(null);
    setMediaOptionsError("");
    setBusy(true);
    try {
      const { data } = await get(`${ROOT}/products/${id}`);
      if (active.current && generation === loadGeneration.current) {
        populate(data);
        await loadMediaOptions(data, generation);
      }
    } catch (e) {
      if (active.current && generation === loadGeneration.current) setError(errorMessage(e));
    } finally {
      if (active.current && generation === loadGeneration.current) setBusy(false);
    }
  }
  useEffect(() => {
    active.current = true;
    if (isNew) populate({ public_key: "", slug: "", category_id: categories[0]?.id || "", translations: { ru: { name: "", description: "" } }, status: "draft", price_mode: "on_request", comparable: true });
    else load();
    return () => { active.current = false; ++loadGeneration.current; };
  }, [id]);
  function field(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  function translation(locale, key, value) {
    setForm((current) => ({ ...current, translations: { ...current.translations, [locale]: { ...current.translations[locale], [key]: value } } }));
  }
  async function save(action = "save") {
    if (inFlight.current || !form) return;
    if (action !== "save" && (specDirty || mediaDirty)) {
      setError("Save or reload your specification and media edits before changing publication state.");
      return;
    }
    if (mediaDirty && !mediaOptions) {
      setError("Reload the product’s reviewed image choices before saving media edits. Your draft is retained.");
      return;
    }
    const specsResult = action === "save" && specDirty ? serializeSpecsDraft(specDraft) : null;
    const mediaResult = mediaPatch(mediaDraft, action === "save" && mediaDirty, mediaOptions);
    const errors = { ...specsResult?.errors, ...mediaResult.errors };
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      setError("Review the marked specification and media fields. Your edits have not been saved.");
      setNotice("");
      return;
    }
    inFlight.current = true;
    setBusy(true); setError(""); setNotice(""); setFieldErrors({});
    try {
      // Native Strapi's fetch client retries every method on 401. Accept that
      // response here and reject it ourselves, outside its retry interceptor.
      // A save must never be replayed under a later login or refreshed session.
      const options = mutationOptions(token);
      let response;
      if (action !== "save") response = await post(`${ROOT}/products/${id}/${action}`, { version: product.version }, options);
      else {
        const body = { ...(!isNew ? { slug: form.slug } : {}), sku: form.sku || null, category_id: form.category_id, translations: form.translations, status: form.status, comparable: form.comparable, price_mode: form.price_mode, price: form.price_mode === "fixed" ? form.price : null, currency: form.price_mode === "fixed" ? form.currency : null };
        if (specsResult) body.specs = specsResult.specs;
        Object.assign(body, mediaResult.body);
        response = isNew ? await post(`${ROOT}/products`, body, options) : await put(`${ROOT}/products/${id}`, { ...body, version: product.version }, options);
      }
      acceptMutationResponse(response);
      if (!active.current) return;
      populate(response.data);
      setNotice("Карточка сохранена");
      onSaved(response.data);
      if (!isNew) await loadMediaOptions(response.data, ++loadGeneration.current);
    } catch (e) {
      if (active.current) { setError(errorMessage(e)); setFieldErrors(validationErrors(e)); }
    } finally {
      inFlight.current = false;
      if (active.current) setBusy(false);
    }
  }
  const currencyErrors = fieldErrors.currency ? { ...fieldErrors, currency: `Enter a valid ISO currency code, such as KZT, USD or EUR. ${fieldErrors.currency}` } : fieldErrors;
  return <section className="alageum-editor" aria-label="Карточка оборудования" aria-busy={busy}>
    <div className="alageum-toolbar"><h2>{isNew ? "Добавить оборудование" : "Редактировать оборудование"}</h2><button type="button" onClick={onClose}>Закрыть карточку</button></div>
    {error && <p className="alageum-error" role="alert">{error}</p>}
    {notice && <p role="status" className="alageum-success">{notice}</p>}
    {!form ? <p>Загружаем карточку…</p> : <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <fieldset disabled={busy}>
        <div className="alageum-grid">
          <SpecField label="Категория" path="category_id" errors={fieldErrors}><select value={form.category_id} onChange={(e) => field("category_id", e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{nameOf(c)}{c.is_published ? "" : " (unpublished)"}</option>)}</select></SpecField>
          <Field label="Артикул"><input maxLength={120} value={form.sku} onChange={(e) => field("sku", e.target.value)} /></Field>
          <Field label="Статус"><select value={form.status} onChange={(e) => field("status", e.target.value)}><option value="draft">Черновик</option><option value="published">Опубликовано</option><option value="hidden">Скрыто</option></select></Field>
        </div>
        <div className="alageum-actions" role="group" aria-label="Язык карточки">
          {LOCALES.map(([locale, label]) => <button key={locale} type="button" aria-pressed={locale === language} onClick={() => setLanguage(locale)}>
            {label}{form.translations[locale]?.name?.trim() ? " ✓" : ""}
          </button>)}
        </div>
        <Field label="Название оборудования"><input maxLength={500} value={form.translations[language]?.name || ""} onChange={(e) => translation(language, "name", e.target.value)} /></Field>
        <Field label="Описание"><textarea rows={4} maxLength={20000} value={form.translations[language]?.description || ""} onChange={(e) => translation(language, "description", e.target.value)} /></Field>
        <div className="alageum-grid">
          <Field label="Цена"><select value={form.price_mode} onChange={(e) => field("price_mode", e.target.value)}><option value="on_request">По запросу</option><option value="fixed">Фиксированная цена</option></select></Field>
          {form.price_mode === "fixed" && <><SpecField label="Цена" path="price" errors={fieldErrors}><input required inputMode="decimal" value={form.price} onChange={(e) => field("price", e.target.value)} /></SpecField><SpecField label="Валюта" path="currency" errors={currencyErrors}><input required maxLength={3} pattern="[A-Z]{3}" value={form.currency} onChange={(e) => field("currency", e.target.value.toUpperCase())} /></SpecField></>}
        </div>
        <Specifications draft={specDraft} category={categories.find((c) => c.id === form.category_id)} errors={fieldErrors} onChange={(next) => { setSpecDraft(next); setSpecDirty(true); }} />
        <Media draft={mediaDraft} options={mediaOptions} optionsError={mediaOptionsError} optionsLoading={mediaOptionsLoading} productId={product.id} token={token} isNew={isNew} dirty={mediaDirty} errors={fieldErrors} onChange={(next) => { setMediaDraft(next); setMediaDirty(true); }} />
        <label className="alageum-checkbox"><input type="checkbox" checked={form.comparable} onChange={(e) => field("comparable", e.target.checked)} />Показывать в сравнении</label>
        {!isNew && (specDirty || mediaDirty) && <p className="alageum-muted">Save or reload your specification and media edits before using Hide product or Restore draft.</p>}
        <div className="alageum-actions"><button className="alageum-primary" type="submit">{busy ? "Сохраняем…" : "Сохранить"}</button>
          {!isNew && <button type="button" disabled={specDirty || mediaDirty} onClick={() => save(product.status === "hidden" ? "restore" : "hide")}>{product.status === "hidden" ? "Вернуть в черновики" : "Скрыть с сайта"}</button>}
          {!isNew && <button type="button" onClick={load}>Обновить карточку</button>}
        </div>
      </fieldset>
    </form>}
  </section>;
}

function CatalogContents({ token }) {
  const { get } = useFetchClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const id = searchParams.get("product");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], total: 0 });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  useEffect(() => {
    const current = ++generation.current;
    setLoading(true); setError("");
    Promise.all([get(`${ROOT}/products?${new URLSearchParams({ page: String(page), page_size: "20", q: search })}`), get(`${ROOT}/categories?page_size=100`)])
      .then(([products, cats]) => { if (generation.current === current) { setResult(products.data); setCategories(cats.data.items); } })
      .catch((e) => { if (generation.current === current) { setResult({ items: [], total: 0 }); setCategories([]); setError(errorMessage(e)); } })
      .finally(() => { if (generation.current === current) setLoading(false); });
    return () => { ++generation.current; };
  }, [page, search, revision]);
  function select(product) { setSearchParams(product ? { product } : {}); }
  return <main className="alageum-catalog">
    <div className="alageum-toolbar"><div><p className="alageum-eyebrow">ALAGEUM</p><h1>Оборудование</h1><p>Карточки, характеристики и публикация на сайте</p></div><button disabled={!categories.length} onClick={() => select("new")}>Добавить оборудование</button></div>
    {error && <p className="alageum-error" role="alert">{error}</p>}
    {id && categories.length > 0 && <Editor key={id} id={id} token={token} categories={categories} onClose={() => select(null)} onSaved={(product) => { setRevision((n) => n + 1); if (id === "new") select(product.id); }} />}
    <form className="alageum-search" onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(query.trim()); }}><Field label="Поиск оборудования"><input maxLength={200} value={query} onChange={(e) => setQuery(e.target.value)} /></Field><button type="submit">Найти</button></form>
    <p role="status">{loading ? "Загружаем каталог…" : `Найдено: ${result.total}`}</p>
    <div className="alageum-table-wrap"><table><thead><tr><th>Product</th><th>Public key</th><th>Статус</th><th>Version</th></tr></thead><tbody>{result.items.map((p) => <tr key={p.id}><td><button className="alageum-link" onClick={() => select(p.id)}>{nameOf(p)}</button></td><td>{{ draft: "Черновик", published: "Опубликовано", hidden: "Скрыто" }[p.status]}</td></tr>)}</tbody></table></div>
    {!loading && result.items.length === 0 && !error && <p>Оборудование не найдено</p>}
    <nav className="alageum-actions" aria-label="Страницы каталога"><button disabled={page === 1 || loading} onClick={() => setPage((n) => n - 1)}>Назад</button><span>Страница {page}</span><button disabled={page * 20 >= result.total || loading} onClick={() => setPage((n) => n + 1)}>Далее</button></nav>
  </main>;
}

// This key only resets local UI state; native server authorization remains the
// security boundary. Native refresh rotates session IDs, so renewal must preserve
// unsaved edits. Account changes remount; native logout unmounts the admin route.

export default function Catalog() {
  const token = useAuth("ALAGEUM catalog", (auth) => auth.token);
  const principal = accountKey(token || "");
  if (!principal) return <main className="alageum-catalog"><p role="alert">Sign in to manage the catalog.</p></main>;
  return <CatalogContents key={principal} token={token} />;
}
