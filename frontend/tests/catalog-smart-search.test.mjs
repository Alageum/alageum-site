import test from 'node:test';
import assert from 'node:assert/strict';
import { officialProducts as products } from '../lib/catalog/data.js';
import { filterProducts } from '../lib/catalog/query.js';
import { filterAdvancedProducts } from '../lib/catalog/advancedQuery.js';
import { prepareSearch, rankProducts, searchScore, searchSections } from '../lib/catalog/search.js';

const ids = q => filterProducts(products, { q }).map(product => product.id).sort();
const top = q => rankProducts(filterProducts(products, { q }), prepareSearch(products, q))[0];

test('every product is found by its own designation and by its name', () => {
  for (const product of products) for (const q of [product.designation || product.sku, product.name].filter(Boolean)) assert.ok(searchScore(product, prepareSearch(products, q)) > 0, q);
});

test('word forms, typos, keyboard layout and transliteration find the same products', () => {
  const same = [['трансформатор', 'трансформаторы', 'трнасформатор', 'трансфарматор', 'nhfycajhvfnjh'], ['сухой трансформатор', 'сухие трансформаторы'],
    ['ячейка', 'ячейки'], ['подстанция', 'подстанции', 'подстнция'], ['тмг', 'tmg', 'nvu', 'ТМГ'], ['КСО-292', 'ксо 292', 'кso-292'], ['25 МВА', '25000 кВА', '25 mva'], ['10/0,4', '10/0.4']];
  for (const [first, ...others] of same) { assert.ok(ids(first).length, first); for (const q of others) assert.deepEqual(ids(q), ids(first), `${q} / ${first}`); }
  assert.equal(prepareSearch(products, 'трнасформатор').corrected, 'трансформатор');
});

test('equipment is found by type, trade shorthand and voltage class', () => {
  assert.ok(ids('сухой трансформатор').length > 50);
  for (const q of ['выключатель', 'релейная защита', 'рза', 'КРУЭ', 'щит учёта', 'станция катодной защиты', 'трансформатор для жд']) assert.ok(ids(q).length, q);
  assert.ok(filterProducts(products, { q: '110 кВ' }).some(product => /^ТДН-10000\/110/.test(product.designation)));
  assert.ok(!filterProducts(products, { q: 'щит' }).some(product => product.category === 'transformers'));
});

test('the closest match comes first and electrical units stay strict', () => {
  assert.match(top('тмг 1000').name, /1000/); assert.match(top('ТМГ-1000/10/0,4').name, /^ТМГ-1000\/10/);
  assert.notEqual(top('сухой трансформатор').category, 'accessories');
  assert.deepEqual(ids('ТМГ-630 630 А'), []);
  assert.ok(!ids('ТМГ-630').includes('tmgf-630'));
});

test('unknown words are reported, never silently widened to the whole catalogue', () => {
  const search = prepareSearch(products, 'печной трансформатор');
  assert.deepEqual(search.ignored, ['печной']); assert.equal(searchSections('печной трансформатор')[0].id, 'furnace-transformers');
  assert.deepEqual(ids('хлам123'), []); assert.deepEqual(ids('абракадабрище'), []);
  assert.deepEqual(filterAdvancedProducts(products, { q: 'трнасформатор', searchMode: 'exact' }), []);
});
