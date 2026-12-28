import { catalogDirections } from '../public/catalog-directions.js';
import { equipmentTypeFor, facetValues } from './grouping.js';
import { equipmentModelName } from './models/types.js';

const categoryWords = {
  transformers: 'трансформатор', switchgear: 'коммутация распределение', substations: 'комплектная подстанция',
  cabinets: 'шкаф щит', reactors: 'реактор', accessories: 'принадлежности', protection: 'катодная электрохимическая защита измерение',
};
// Trade shorthand and foreign words; every word of a phrase must match.
const aliases = {
  transformer: ['трансформатор'], transformers: ['трансформатор'], autotransformer: ['автотрансформатор'], oil: ['масляный'], dry: ['сухой'],
  substation: ['подстанция'], substations: ['подстанция'], switchgear: ['распределительное'], cabinet: ['шкаф'], cabinets: ['шкаф'],
  reactor: ['реактор'], reactors: ['реактор'], furnace: ['печной'], railway: ['железнодорожный'],
  тарату: ['распределительное'], құрғақ: ['сухой'], майлы: ['масляный'], қосалқы: ['подстанция'], станциялар: ['подстанция'], реакторлар: ['реактор'],
  жд: ['железных дорог', 'железнодорожный'], железный: ['железных', 'железнодорожный'], рза: ['релейная защита'], эхз: ['электрохимическая защита'], скз: ['катодная защита'],
  кентау: ['ктз'], кентауский: ['ктз'], уральский: ['утз'], азия: ['asia'], трафо: ['trafo'], медь: ['медными'], гис: ['элегазовой'], gis: ['элегазовой'],
};
const unitAliases = { kva: 'ква', kvar: 'квар', kv: 'кв', kw: 'квт', ka: 'ка', v: 'в', a: 'а', mva: 'мва', mvar: 'мвар' };
const units = new Set(['квар', 'ква', 'квт', 'кв', 'ка', 'в', 'а', 'мва', 'мвар']);
const thousandfold = { мва: 'ква', мвар: 'квар' };
const stopWords = new Set(['и', 'в', 'во', 'на', 'с', 'со', 'для', 'по', 'от', 'до', 'к', 'из', 'под', 'или', 'а', 'the', 'for', 'and', 'of', 'with']);
const lookalikes = Object.fromEntries([...'abcehkmoptxy'].map((letter, index) => [letter, 'авсенкмортху'[index]]));
const keyboard = Object.fromEntries([..."qwertyuiop[]asdfghjkl;'zxcvbnm,.`"].map((key, index) => [key, 'йцукенгшщзхъфывапролджэячсмитьбюё'[index]]));
const digraphs = [['shch', 'щ'], ['sch', 'щ'], ['zh', 'ж'], ['ch', 'ч'], ['sh', 'ш'], ['yu', 'ю'], ['ya', 'я'], ['ts', 'ц']];
const letters = Object.fromEntries([...'abvgdezijklmnoprstufhcyw'].map((letter, index) => [letter, 'абвгдезийклмнопрстуфхцыв'[index]]));
const endings = ['иями', 'ями', 'ами', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'иях', 'ях', 'ах', 'ей', 'ой', 'ый', 'ий', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ую', 'юю', 'ью', 'ия', 'ию', 'ии', 'ов', 'ев', 'ом', 'ем', 'ам', 'ям', 'ых', 'их', 'ым', 'им', 'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь', 'й'];

export const normalizeSearchText = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase('ru').replaceAll('ё', 'е')
  .replace(/[\u2010-\u2015\u2212]/g, '-').replace(/(\d)\.(?=\d)/g, '$1,');
// Punctuation is ignored, but 630/10 must not become the number 63010.
const compact = value => normalizeSearchText(value).replace(/(\d)[^\p{L}\p{N},]+(?=\d)/gu, '$1|').replace(/[^\p{L}\p{N},|]/gu, '').replace(/(^|\D),|,(?=\D|$)/g, '$1');
const wordsOf = value => normalizeSearchText(value).match(/\p{L}+/gu) || [];
const numbersOf = value => normalizeSearchText(value).match(/\d+(?:,\d+)?/g) || [];
function stem(word) {
  if (!/^[а-я]+$/.test(word)) return word;
  const ending = endings.find(item => word.endsWith(item) && word.length - item.length >= 3);
  return ending ? word.slice(0, -ending.length) : word;
}
const transliterate = (word, useDigraphs) => [...(useDigraphs ? digraphs.reduce((text, [from, to]) => text.replaceAll(from, to), word) : word)].map(letter => letters[letter] || letter).join('');
const switchLayout = value => [...value.toLowerCase()].map(key => keyboard[key] || key).join('');

/** Numbers with the electrical unit printed next to them; other units are never guessed. */
function quantitiesOf(product) {
  const found = [];
  const add = (value, unit = '') => {
    const text = normalizeSearchText(value), given = normalizeSearchText(unit).trim();
    if (units.has(given)) found.push(...numbersOf(text).map(number => [number, given]));
    else if (!given) for (const match of text.matchAll(/(\d[\d\s.,;:/()→+-]*)\s*(квар|ква|квт|кв|ка|в|а)(?![\p{L}\p{N}])/gu)) found.push(...numbersOf(match[1]).map(number => [number, match[2]]));
  };
  if (product.power != null) add(product.power, 'кВА');
  if (product.voltage) add(product.voltage, product.voltageUnit ?? 'кВ');
  for (const row of [...(product.technicalSpecs || []), ...(product.configurations || []).flatMap(item => item.specifications || [])]) add(row.value, row.unit);
  for (const current of facetValues(product, 'current')) add(current);
  // ТДН-10000/110: after the slash a transformer or reactor designation states its voltage class in kV.
  if (['transformers', 'reactors'].includes(product.category)) for (const code of [product.designation, product.sku]) {
    for (const match of normalizeSearchText(code).matchAll(/\/(\d+(?:,\d+)?)(?!\d|,)/g)) if (Number(match[1].replace(',', '.')) <= 1150) found.push([match[1], 'кв']);
  }
  return new Set(found.map(([number, unit]) => `${number} ${unit}`));
}

const indexes = new WeakMap(), untranslated = value => value;
function indexOf(product, translate = untranslated) {
  if (!indexes.has(translate)) indexes.set(translate, new WeakMap());
  const cache = indexes.get(translate);
  if (cache.has(product)) return cache.get(product);
  const designations = [product.id, product.name, product.designation, product.sku, product.sourceRow?.variant, ...(product.configurations || []).map(item => item.designation)].filter(Boolean);
  const type = equipmentTypeFor(product);
  // The shared "oil and dry" section would make every oil transformer match "dry".
  const sections = catalogDirections.filter(item => item.id !== 'oil-dry-transformers' && item.productIds?.some(id => id === product.id || id === product.familyId)).map(item => item.title);
  const localized = translate === untranslated ? [] : [product.name, product.description, product.execution, product.familyName, product.subtype, product.cooling, product.installation].map(value => value && translate(value));
  const quantities = quantitiesOf(product);
  const value = {
    codes: designations.map(compact),
    title: [...new Set(wordsOf([...designations.slice(1), product.series, product.familyName].join(' ')))],
    type: [...new Set(wordsOf([product.subtype, type && type !== 'equipment' && equipmentModelName(type), categoryWords[product.category], product.manufacturer].filter(Boolean).join(' ')))],
    text: [...new Set(wordsOf([...sections, product.execution, product.cooling, ...facetValues(product, 'cooling'), product.installation, product.description, ...localized].join(' ')))],
    titleNumbers: new Set(numbersOf([product.name, product.designation, product.sku, product.power].join(' ; '))),
    quantities, quantityNumbers: new Set([...quantities].map(item => item.split(' ')[0])), quantityUnits: new Set([...quantities].map(item => item.split(' ')[1])),
  };
  cache.set(product, value);
  return value;
}

function wordScore(token, word) {
  if (token === word) return 4;
  const base = stem(word), tokenBase = stem(token);
  if (base === tokenBase) return 3;
  // Short words are designations: KTP is found in 2BKTPN, but "щит" is not found in "защита".
  if (word.length <= 5 && base.length <= 4) return token.length <= word.length + 2 && token.includes(base) ? 2 : token.startsWith(base) && token.length <= word.length + 4 ? 1 : 0;
  if (token.startsWith(base)) return 2;
  return (word.length >= 6 && token.includes(base)) || (tokenBase.length >= 6 && word.startsWith(tokenBase)) ? 1 : 0;
}
const best = (tokens, word) => tokens.reduce((score, token) => Math.max(score, wordScore(token, word)), 0);
const phraseScore = (index, phrase) => {
  let total = 0;
  for (const word of wordsOf(phrase)) {
    const score = Math.max(best(index.title, word) * 10, best(index.type, word) * 6, best(index.text, word) * 2);
    if (!score) return 0;
    total += score;
  }
  return total;
};
const numberScore = (index, number) => index.titleNumbers.has(number) ? 60 : index.quantityNumbers.has(number) ? 8 : 0;
function codeScore(index, code) {
  const digit = /\d/;
  let score = 0;
  for (const value of index.codes) for (let at = value.indexOf(code); at >= 0; at = value.indexOf(code, at + 1)) {
    const before = value[at - 1] || '', after = value[at + code.length] || '';
    if ((digit.test(code[0]) && /[\d,]/.test(before)) || (digit.test(code.at(-1)) && /[\d,]/.test(after))) continue;
    score = Math.max(score, value === code ? 400 : at === 0 ? 200 : 100);
  }
  return score;
}
function termScore(index, term) {
  if (term.kind === 'quantity') return index.quantities.has(`${term.number} ${term.unit}`) ? 40 : 0;
  if (term.kind === 'unit') return index.quantityUnits.has(term.unit) ? 1 : 0;
  if (term.kind === 'number') return numberScore(index, term.number);
  if (term.kind === 'none') return 0;
  if (term.kind === 'word') return Math.max(...term.options.map(option => phraseScore(index, option)));
  const exact = Math.max(...term.codes.map(code => codeScore(index, code)));
  if (exact) return exact;
  let total = 0;
  for (const part of term.parts) { const score = termScore(index, part); if (!score) return 0; total += score; }
  return total;
}

function wordTerm(word) {
  const options = [word, ...(aliases[word] || [])];
  if (/[a-z]/.test(word)) options.push(...(/[а-я]/.test(word) ? [[...word].map(letter => lookalikes[letter] || letters[letter] || letter).join('')] : [transliterate(word), transliterate(word, true)]));
  return { kind: 'word', word, options: [...new Set(options)] };
}
function parse(query) {
  const chunks = normalizeSearchText(query).replace(/\s*-\s*/g, '-').split(/[\s;«»"]+/).filter(chunk => /[\p{L}\p{N}]/u.test(chunk));
  const terms = [];
  const quantity = (number, unit) => {
    if (!thousandfold[unit]) return { kind: 'quantity', number, unit };
    return { kind: 'quantity', number: String(Number((Number(number.replace(',', '.')) * 1000).toFixed(3))).replace('.', ','), unit: thousandfold[unit] };
  };
  // In 25-250/6(10)/0,4 кВ the unit belongs to the last number; the rest must only be present.
  const chain = (value, unit) => numbersOf(value).map((number, index, all) => value.includes('/') && index < all.length - 1 ? { kind: 'number', number } : quantity(number, unit));
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i].replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})]+$/gu, ''), next = unitAliases[chunks[i + 1]] || chunks[i + 1];
    const attached = chunk.match(/^([\d,/()-]*\d\)?)(\p{L}+)$/u), attachedUnit = attached && (unitAliases[attached[2]] || attached[2]);
    if (attached && units.has(attachedUnit)) { terms.push(...chain(attached[1], attachedUnit)); continue; }
    if (/^[\d,/()-]+$/.test(chunk)) {
      if (units.has(next)) { terms.push(...chain(chunk, next)); i++; }
      else terms.push(...numbersOf(chunk).map(number => ({ kind: 'number', number })));
      continue;
    }
    const unit = unitAliases[chunk] || chunk;
    if (stopWords.has(chunk)) continue;
    if (units.has(unit)) { if (unit.length > 1) terms.push({ kind: 'unit', unit }); continue; }
    if (/^\p{L}+$/u.test(chunk)) { terms.push(wordTerm(chunk)); continue; }
    const code = compact(chunk), pieces = chunk.match(/\p{L}+|\d+(?:,\d+)?/gu);
    const convert = piece => /[a-z]/.test(piece) ? wordTerm(piece).options.find(option => /^[а-я]+$/.test(option)) || piece : piece;
    terms.push({ kind: 'code', codes: [...new Set([code, compact(chunk.replace(/\p{L}+/gu, convert))])],
      parts: pieces.map(piece => /\d/.test(piece) ? { kind: 'number', number: piece } : wordTerm(piece)) });
  }
  return terms;
}

function distance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let beforeLast = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], beforeLast[j - 2] + 1);
    }
    beforeLast = last; last = row;
  }
  return last[b.length];
}

const prepared = new WeakMap();
/** Understand a query against the whole catalogue once: layout, typos and words the catalogue does not know. */
export function prepareSearch(products, query, translate = untranslated) {
  const text = String(query ?? '').trim().slice(0, 200);
  if (!text) return { terms: [], corrected: '', ignored: [] };
  if (!prepared.has(products)) prepared.set(products, new WeakMap());
  const byTranslate = prepared.get(products);
  if (!byTranslate.has(translate)) byTranslate.set(translate, { results: new Map(), known: new Map(), vocabulary: null });
  const cache = byTranslate.get(translate);
  if (cache.results.has(text)) return cache.results.get(text);
  const known = term => {
    const key = JSON.stringify(term);
    if (!cache.known.has(key)) cache.known.set(key, products.some(product => (product.members || [product]).some(member => termScore(indexOf(member, translate), term) > 0)));
    return cache.known.get(key);
  };
  // An exact designation such as ТМГ-630 must not widen to ТМГФ-630 while the catalogue has it.
  const narrow = list => list.map(term => term.kind === 'code' && term.parts.filter(part => part.kind === 'number').length < 2 && known({ ...term, parts: [{ kind: 'none' }] }) ? { ...term, parts: [{ kind: 'none' }] } : term);
  let terms = narrow(parse(text)), corrected = '';
  const isKnown = term => term.kind !== 'word' || known(term);
  if (/[a-z]/i.test(text) && !/[а-я]/i.test(text) && !terms.every(known)) {
    const switched = switchLayout(text), other = narrow(parse(switched));
    if (other.length && other.every(known)) { terms = other; corrected = switched; }
  }
  if (!terms.every(isKnown)) {
    if (!cache.vocabulary) {
      cache.vocabulary = new Map();
      for (const product of products) for (const member of product.members || [product]) {
        const index = indexOf(member, translate);
        for (const word of new Set([...index.title, ...index.type, ...index.text])) if (word.length >= 5) cache.vocabulary.set(word, (cache.vocabulary.get(word) || 0) + 1);
      }
    }
    const fixes = new Map();
    terms = terms.map(term => {
      if (isKnown(term) || term.word.length < 5) return term;
      const limit = term.word.length >= 8 ? 2 : 1;
      let match = null;
      for (const [word, count] of cache.vocabulary) {
        const steps = Math.min(...term.options.map(option => distance(option, word, limit)));
        if (steps <= limit && (!match || steps < match.steps || (steps === match.steps && count > match.count))) match = { word, steps, count };
      }
      if (!match) return term;
      fixes.set(term.word, match.word);
      return wordTerm(match.word);
    });
    if (fixes.size) corrected = normalizeSearchText(corrected || text).replace(/\p{L}+/gu, word => fixes.get(word) || word);
  }
  // Unknown words are dropped only while something meaningful remains; numbers and units always stay strict.
  const unknown = terms.filter(term => !isKnown(term)), rest = terms.filter(isKnown);
  const code = compact(text), whole = code.length >= 5 && terms.some(term => term.kind === 'word' || term.kind === 'code') ? code : '';
  const result = unknown.length && rest.some(term => term.kind === 'word' || term.kind === 'code')
    ? { terms: rest, whole, corrected, ignored: unknown.map(term => term.word) } : { terms, whole, corrected, ignored: [] };
  if (cache.results.size > 100) cache.results.clear();
  cache.results.set(text, result);
  return result;
}

export function searchScore(product, search, translate = untranslated) {
  const index = indexOf(product, translate);
  // The whole query is a designation or its beginning, spelled any way.
  const whole = !search.whole ? 0 : /\d/.test(search.whole) ? codeScore(index, search.whole) : index.codes.includes(search.whole) && 400;
  if (whole) return whole * 2;
  let total = 1;
  for (const term of search.terms) { const score = termScore(index, term); if (!score) return 0; total += score; }
  // Spare parts mention the equipment they belong to; the equipment itself comes first.
  return product.category === 'accessories' ? total / 4 : total;
}

/** Most relevant first; equal scores keep the usual order by name. */
export function rankProducts(products, search, translate = untranslated) {
  return products.map(product => [product, Math.max(...(product.members || [product]).map(member => searchScore(member, search, translate)))])
    .sort(([a, x], [b, y]) => y - x || a.name.localeCompare(b.name, 'ru', { numeric: true })).map(([product]) => product);
}

/** Catalogue sections named in the query, including those without published products. */
export function searchSections(query, translate = untranslated) {
  const words = parse(query).filter(term => term.kind === 'word');
  if (!words.length) return [];
  return catalogDirections.map(section => {
    const title = wordsOf(`${section.title} ${translate(section.title)}`), text = wordsOf(section.description);
    const scores = words.map(term => Math.max(...term.options.map(option => {
      const parts = wordsOf(option).map(word => Math.max(best(title, word) * 3, best(text, word)));
      return Math.min(...parts);
    })));
    return [section, scores.some(score => !score) ? 0 : scores.reduce((sum, score) => sum + score, 0)];
  }).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([section]) => section);
}
