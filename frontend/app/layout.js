import { headers, cookies } from 'next/headers';
import { localizeMetadata } from '@/lib/i18n/server';
import { LocaleProvider } from '@/components/locale/LocaleProvider';
import './globals.css';
import './site-shell.css';
import './catalog.css';
import './public-pages.css';
import './quote-print.css';
import './brand-experience.css';
import './brand-motion.css';
import './project-cases.css';
import './partner-marquee.css';
import './brand-details.css';
import './ecosystem.css';
import './design-system.css';
import './alageum-theme.css';
import { QUOTE_PRINT_FALLBACK } from '@/lib/quotes/print';
import { AuthProvider } from '@/components/AuthProvider';
import { ApiSelectionProvider } from '@/components/catalog/ApiSelectionProvider';
import { SelectionProvider } from '@/components/catalog/SelectionProvider';
import { products } from '@/lib/catalog/data';
import ExperienceShell from '@/components/ExperienceShell';
import EditorialCatalogGroups from '@/components/catalog/EditorialCatalogGroups';
import { editorialCatalogGroups } from '@/lib/public/site-editor-content';
import { loadSiteSection } from '@/lib/api/siteEditorServer';
import EditorialSalesContact from '@/components/public/EditorialSalesContact';
import { editorialSalesContact } from '@/lib/public/sales-contact';

const selectionProducts = products.map(({ id }) => ({ id }));

const baseMetadata = { title: { default: 'ALAGEUM Electric — компания, продукция, карьера', template: '%s · ALAGEUM Electric' }, description: 'Электротехническое оборудование ALAGEUM Electric: каталог, предприятия, решения и подготовка запроса.', robots: { index: false, follow: false } };
export async function generateMetadata({ params }) { return localizeMetadata(baseMetadata, (await params)?.locale || 'ru'); }
export default async function RootLayout({ children }) {
  const locale = (await headers()).get('x-alageum-locale') || (await cookies()).get('alageum-locale')?.value || 'ru';
  const [catalog, locations] = await Promise.all([loadSiteSection('catalog-groups', locale), loadSiteSection('locations', locale)]);
  const groups = editorialCatalogGroups(catalog);
  return <html lang={locale} data-scroll-behavior="smooth"><body><LocaleProvider locale={locale}><AuthProvider><ApiSelectionProvider><SelectionProvider products={selectionProducts}><EditorialCatalogGroups groups={groups}><EditorialSalesContact value={editorialSalesContact(locations)}><ExperienceShell>{children}</ExperienceShell></EditorialSalesContact></EditorialCatalogGroups></SelectionProvider></ApiSelectionProvider></AuthProvider></LocaleProvider><p data-quote-native-print-fallback="">{QUOTE_PRINT_FALLBACK}</p></body></html>;
}
