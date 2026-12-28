import { facetValues } from './grouping.js';
import { prepareSearch, searchScore } from './search.js';
export { normalizeSelection } from './selection.js';

export const PAGE_SIZE = 6;
export const filterKeys = ['category', 'equipmentType', 'recordKind', 'power', 'voltage', 'cooling', 'installation', 'current', 'subtype', 'function'];
export const normalizeQuery = (value) => String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase('ru')
  .replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ');
export function filterProducts(products, params = {}, omit = '', translate) {
  if (products.some((product) => product.isCatalogGroup)) return filterCatalogGroups(products, params, omit, translate);
  const search = prepareSearch(products, params.q, translate);
  return products.filter((product) => searchScore(product, search, translate) > 0 && filterKeys.every((key) => key === omit || !params[key]
    || String(product[key]) === String(params[key]) || ((product.source === 'official' || product.source === 'api') && facetValues(product, key).includes(String(params[key])))));
}

/** Every active condition must match the same original member; a series is emitted once. */
export function filterCatalogGroups(groups, params = {}, omit = '', translate) {
  const search = prepareSearch(groups, params.q, translate);
  return groups.flatMap((group) => {
    const members = group.members || [group];
    const matchingMembers = members.filter((member) => searchScore(member, search, translate) > 0 && filterKeys.every((key) => {
      if (key === omit || !params[key]) return true;
      const value = String(params[key]);
      // The exact raw field keeps old bookmarked URLs (e.g. voltage=380/220) working.
      return String(member[key]) === value || facetValues(member, key).includes(value);
    }));
    return matchingMembers.length ? [{ ...group, matchingMemberIds: matchingMembers.map((member) => member.id) }] : [];
  });
}

export function getCatalogFacetOptions(groups, key, params = {}) {
  return getProductFacetOptions(groups, key, params);
}

/** Hierarchical navigation filters original product rows; it never collapses them into families. */
export function getProductFacetOptions(products, key, params = {}) {
  return [...new Set(filterProducts(products, params, key).flatMap((product) => facetValues(product, key)))]
    .sort((a, b) => a.localeCompare(b, 'ru', { numeric: true }));
}
export function sortProducts(products, sort = 'name') {
  return [...products].sort((a, b) => {
    if (sort === 'power-asc' || sort === 'power-desc') {
      const power = (product) => {
        if (!product.isCatalogGroup) return product.power;
        const values = facetValues(product, 'power').filter((value) => /^\d+(?:[.,]\d+)?$/.test(value)).map((value) => Number(value.replace(',', '.')));
        return values.length ? Math.min(...values) : null;
      };
      const aPower = power(a);
      const bPower = power(b);
      if (aPower == null && bPower != null) return 1;
      if (bPower == null && aPower != null) return -1;
      const delta = (aPower ?? 0) - (bPower ?? 0);
      if (delta) return sort === 'power-desc' ? -delta : delta;
    }
    return a.name.localeCompare(b.name, 'ru', { numeric: true });
  });
}
// Keep optimistic UI while the URL is unchanged; an acknowledged URL/history move wins.
export function reconcileComparisonDraft(value, previous) {
  const query = value || '';
  return previous?.query === query ? previous : { query, ids: query.split(',') };
}

export function parseComparison(value, products, max = 4) {
  const allowed = new Set(products.map((product) => product.id));
  return [...new Set(String(value || '').split(','))].filter((id) => allowed.has(id)).slice(0, max);
}
export function selectionCsv(items, products, translate = value => value) {
  const cell = (value) => {
    const raw = String(value);
    const safe = /^[=+@\-\t\r\n]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return '\uFEFF' + [['Подборка — не заказ', 'Обозначение', 'Наименование', 'Количество'].map(translate), ...items.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return [translate(product?.source === 'api' ? 'Актуальный каталог API; не заказ' : product?.source === 'official' ? 'Официальный каталог; исполнение уточняется' : 'ДЕМО — не заказ; синтетические данные'), product?.designation || product?.sku || '', translate(product?.name || ''), item.quantity];
  })].map((row) => row.map(cell).join(';')).join('\r\n');
}

export function paginationWindow(page, count) {
 const pages = [...new Set([1, count, page - 1, page, page + 1].filter(n => n >= 1 && n <= count))].sort((a,b) => a-b);
 return pages.flatMap((n,i) => i && n - pages[i-1] > 1 ? [null,n] : [n]);
}
