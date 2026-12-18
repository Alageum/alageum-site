'use client';

import E from '@/components/locale/LocaleElement';
import { useTranslate } from '@/components/locale/LocaleProvider';
import Image from '@/components/locale/LocaleImage';
import Link from '@/components/locale/LocaleLink';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { isApiCatalog } from '@/lib/catalog/apiData';
import { productById, officialProducts, specRows, valueOrDash, specUnit } from '@/lib/catalog/data';
import { equipmentTypeFor, getCatalogSpecSummary } from '@/lib/catalog/grouping';
import { equipmentModelName } from '@/lib/catalog/models/types';
import { displayProductName } from '@/lib/catalog/presentation';
import { ImportedSpecifications } from './ImportedProductData';
import { LiveProductDetails } from './LiveCatalog';
import { ProductOverview, productCatalogHref } from './ProductOverview';
import ProductIcon from './ProductIcon';
import ProductPhotoVisual from './ProductPhotoVisual';
import ProductSpecificationRows from './ProductSpecificationRows';
import RelatedProducts from './RelatedProducts';
import { useSelection } from './SelectionProvider';

function StaticProductDetails({ id }) {
  const params = useSearchParams();
  const tx = useTranslate();
  const [notice, setNotice] = useState('');
  const selection = useSelection();
  const product = productById(id);
  const from = params.get('from');
  const source = product?.source === 'demo' ? 'demo' : null;
  const catalogHref = productCatalogHref(from, source);
  if (!product) return <div className="catalog-page"><div className="catalog-empty">
    <E as="p" className="catalog-kicker">КАТАЛОГ</E><E as="h1">Позиция не найдена</E>
    <E as="p">Возможно, ссылка устарела. Выберите позицию из текущего каталога.</E>
    <Link className="catalog-button primary" href={catalogHref}>Вернуться в каталог</Link>
  </div></div>;
  const official = product.source === 'official';
  const supplied = product.sourceKind === 'supplied-pdf';
  const name = displayProductName(product);
  const designation = product.designation || product.sku || name;
  const visual = official
    ? <ProductPhotoVisual key={product.id} product={product} records={officialProducts}/>
    : <div className="product-visual">
      {product.image ? <Image src={product.image} alt={product.imageCaption || 'Иллюстрация из дизайн-системы'} width={520} height={440} priority/> : <E as="p" className="product-no-image">Изображение не предоставлено</E>}
      {product.image && <E as="p" className="catalog-meta">{product.imageCaption || 'Иллюстрация · не изображение конкретной модели'}</E>}
    </div>;

  return <div className="catalog-page product-page">
    <E as="nav" className="breadcrumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link><span aria-hidden="true">/</span><Link href={catalogHref}>Каталог</Link><span aria-hidden="true">/</span><E>Карточка оборудования</E></E>
    <ProductOverview product={product} records={officialProducts} visual={visual} price={official ? 'Цена уточняется' : 'Демо · без цены'}
      classification={official && <p className="model-type-label"><ProductIcon product={product} size={28}/><E>{equipmentModelName(equipmentTypeFor(product))}</E></p>}
      actions={<E as="button" className="catalog-button primary" onClick={() => { selection.add(product.id); setNotice(`${tx(designation)} — ${tx('Оборудование добавлено в подборку')}`); }} aria-label={`${tx('В подборку')} ${tx(designation)}`}>Добавить в подборку <span aria-hidden="true">+</span></E>}
      notice={notice && <>{notice} <Link href="/selection">Открыть подборку</Link></>}
    />
    <section className="product-panel">
      <E as="h2">Технические характеристики</E>
      {!supplied && product.variantSpecs?.length > 0 && <ProductSpecificationRows product={product} records={officialProducts}/>}
      {!supplied && !product.variantSpecs?.length && <dl className="technical-specs">
        {(official ? [...getCatalogSpecSummary(product, officialProducts), { key: 'manufacturer', label: 'Производители серии', value: valueOrDash(product.manufacturer), unit: '' }] : specRows).map(row => <div key={row.key}>
          <E as="dt" className="catalog-spec-text">{row.label}</E>
          <E as="dd" className="catalog-spec-text">{row.value ?? valueOrDash(product[row.key])}</E>
          <E className="catalog-spec-text">{row.value ? row.unit : product[row.key] == null ? '—' : specUnit(product, row) || '—'}</E>
        </div>)}
      </dl>}
      <ImportedSpecifications product={product}/>
    </section>
    {official && <RelatedProducts product={product}/>}
  </div>;
}

export default function ProductDetails({ id }) {
  const params = useSearchParams();
  return isApiCatalog(params) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ? <LiveProductDetails id={id}/> : <StaticProductDetails id={id}/>;
}
