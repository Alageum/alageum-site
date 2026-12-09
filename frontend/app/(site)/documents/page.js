import E from '@/components/locale/LocaleElement';
import Link from '@/components/locale/LocaleLink';
import CorporateArrow from '@/components/public/CorporateArrow';
import CorporatePhoto from '@/components/public/CorporatePhoto';
import { designerCatalogues, designerQuestionnaires, transformerQuestionnaireArchive } from '@/lib/public/designer-questionnaires';
import { loadSiteSection } from '@/lib/api/siteEditorServer';
import { getManufacturerPhoto } from '@/lib/public/photography';
import '@/components/public/corporate-home.css';
import DesignerWorkspace from './DesignerWorkspace';
import styles from './designers.module.css';

export const metadata = {
  title: 'Проектировщикам · Alageum Electric',
  description: 'Опросные листы, технические каталоги и запрос документации на оборудование Alageum Electric.',
};

function formatOf(href) {
  return new URL(href, 'http://localhost').pathname.split('.').at(-1).toUpperCase();
}

export default async function Documents({ params }) {
  const records = await loadSiteSection('documents', (await params)?.locale);
  const questionnaires = designerQuestionnaires.map(({ id, title, files }) => ({
    id, title, files: records === null
      ? files.map(([name, file]) => [name, `/documents/questionnaires/${file}`])
      : records.filter(item => item.group === title).map(item => [item.title, item.file_url]),
  })).filter(group => group.files.length);
  const catalogues = records === null ? designerCatalogues : records
    .filter(item => item.group === 'Каталоги и список поставок')
    .map(item => ({ ...item, href: item.file_url }));
  const archives = records === null
    ? [{ title: 'Скачать опросные листы 35–110 кВ', file_url: transformerQuestionnaireArchive }]
    : records.filter(item => item.group === 'Архив опросных листов');
  return <div className={`site-container ${styles.page}`}>
    <header className={styles.hero}>
      <div className={styles.heroCopy}>
        <E as="nav" className={styles.breadcrumbs} aria-label="Хлебные крошки">
          <Link href="/">Alageum</Link><span aria-hidden="true">/</span><E aria-current="page">Проектировщикам</E>
        </E>
        <E as="h1">Проектировщикам</E>
        <E as="p">Подберите оборудование, скачайте опросный лист или запросите документацию для проекта.</E>
        <div className={styles.actions}>
          <Link className="site-button site-button-primary" href="#documentation-request">Запросить документацию <CorporateArrow /></Link>
          <Link className="site-button" href="#questionnaires">Опросные листы <CorporateArrow direction="down" /></Link>
        </div>
      </div>
      <CorporatePhoto photo={getManufacturerPhoto('asia-trafo')} className={styles.heroPhoto} priority sizes="(max-width: 800px) 100vw, 42vw" />
    </header>

    <E as="nav" className={styles.sectionNav} aria-label="На этой странице">
      <Link href="#technical-catalogs">Оборудование</Link>
      <Link href="#questionnaires">Опросные листы</Link>
      <Link href="#corporate-materials">Каталоги и список поставок</Link>
      <Link href="#documentation-request">Заявка на документацию</Link>
    </E>

    <DesignerWorkspace>
      <section id="questionnaires" className={styles.section} aria-labelledby="designer-questionnaires">
        <div className={styles.sectionHeading}>
          <E as="h2" id="designer-questionnaires">Опросные листы</E>
          {archives.map(archive => <E key={archive.file_url} as="a" className={styles.archiveLink} href={archive.file_url} download>
            <E>{archive.title}</E><small>{formatOf(archive.file_url)}</small><CorporateArrow direction="down" />
          </E>)}
        </div>
        <E as="p" className={styles.lead}>Скачайте бланк для нужной модели и заполните параметры объекта.</E>
        <div className={styles.questionnaires}>
          {questionnaires.map(({ id, title, files }) => (
            <details key={id} className={styles.questionnaireGroup}>
              <summary><E>{title}</E><span className={styles.count}>{files.length}</span><span className={styles.chevron} aria-hidden="true" /></summary>
              <ul className={styles.files}>
                {files.map(([name, file]) => (
                  <li key={file}>
                    <E>{name}</E>
                    <E as="a" href={file} download aria-label={`Скачать опросный лист ${name}`}>
                      <E as="small">{formatOf(file)}</E><CorporateArrow direction="down" />
                    </E>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>

      <section id="corporate-materials" className={styles.section} aria-labelledby="designer-materials">
        <div className={styles.sectionHeading}><E as="h2" id="designer-materials">Каталоги и список поставок</E></div>
        <ul className={styles.files}>
          {catalogues.map(file => <li key={file.href}>
            <div><E as="h3">{file.title}</E><E as="p">{file.description}</E></div>
            <E as="a" href={file.href} target="_blank" rel="noopener noreferrer" aria-label={`${file.title} (${formatOf(file.href)})`}><E as="small">{formatOf(file.href)}</E><CorporateArrow /></E>
          </li>)}
        </ul>
        <E as="p" className={styles.note}>Габариты, схемы и комплектация зависят от исполнения. Для рабочей документации запросите чертежи по параметрам вашего проекта.</E>
      </section>
    </DesignerWorkspace>
  </div>;
}
