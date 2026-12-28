import LocaleElement from "@/components/locale/LocaleElement";
import { catalogConfigurationLabel, displaySpecLabel } from '@/lib/catalog/presentation';

export default function CatalogConfigurations({ product, configurations = product.configurations || [] }) {
  if (!configurations.length) return null;
  return <LocaleElement as="section" className="catalog-variants catalog-table-configurations"><LocaleElement as="h3">Табличные строки и варианты <LocaleElement as="span">({configurations.length})</LocaleElement></LocaleElement>
    {configurations.map((configuration, index) => {
      const label = catalogConfigurationLabel(configuration, index);
      const designation = configuration.designation || label;
      const qualifier = label === designation ? '' : label.startsWith(`${designation} · `) ? label.slice(designation.length + 3) : label;
      return <LocaleElement as="details" className="catalog-configuration" key={configuration.id || index} data-configuration-id={configuration.id || undefined}>
        <LocaleElement as="summary" className="catalog-spec-text"><LocaleElement as="span" className="configuration-designation">{designation}</LocaleElement>{qualifier && <LocaleElement as="span" className="configuration-qualifier">{qualifier}</LocaleElement>}<LocaleElement as="span" className="configuration-meta">{configuration.kind === 'code-option' ? 'Индекс обозначения' : 'Строка таблицы'}</LocaleElement></LocaleElement>
        <LocaleElement as="dl">{(configuration.specifications || []).map((spec, i) => <LocaleElement as="div" key={i}><LocaleElement as="dt" className="catalog-spec-text">{displaySpecLabel(spec.label)}</LocaleElement><LocaleElement as="dd" className="catalog-spec-text">{spec.value ?? '—'}</LocaleElement><LocaleElement as="span" className="configuration-source catalog-spec-text"><LocaleElement as="span">{spec.unit || '—'}</LocaleElement></LocaleElement></LocaleElement>)}</LocaleElement>
        {!!configuration.notes?.length && <LocaleElement as="ul">{configuration.notes.map((note, i) => <LocaleElement as="li" key={i}>{note}</LocaleElement>)}</LocaleElement>}
      </LocaleElement>;
    })}
  </LocaleElement>;
}
