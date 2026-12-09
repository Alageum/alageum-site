import E from '@/components/locale/LocaleElement';
import CorporatePhoto from '../CorporatePhoto';
import { Jump } from './Story';
import { companyHistory as archive } from '@/lib/public/company';
import { editorialPhoto } from '@/lib/public/site-editor-media';
import { storyPhotos } from '@/lib/public/story-photography';
import styles from './HistoryExplorer.module.css';

export default function HistoryExplorer({ records = null }) {
  const companyHistory = records === null ? archive : records.map(record => ({
    id: record.slug, year: record.period, title: record.title, events: record.description.split(/\n+/).filter(Boolean),
    href: record.link, planned: record.planned, photo: editorialPhoto(record.photo, record.title),
  }));
  if (!companyHistory.length) return null;
  return (
    <div className={styles.timeline}>
      <div className={styles.archive}>
        <p className={styles.archiveYear}>{companyHistory[0].year}</p>
        <E as="p" className={styles.archiveLead}>История Alageum Electric началась с Кентауского трансформаторного завода.</E>
        <CorporatePhoto photo={storyPhotos.history} className={styles.archivePhoto} sizes="(max-width: 800px) 100vw, 34vw" />
      </div>
      <ol className={styles.events} role="list">
        {companyHistory.map(({ id, year, title, events, href, planned, photo }) => (
          <li key={id || year}>
            <details className={styles.milestone} name="company-history">
              <summary>
                <span className={styles.year}>{year}</span>
                <span className={styles.label}><E>{title}</E>{planned && <E as="small">В планах</E>}</span>
                <span className={styles.indicator} aria-hidden="true" />
              </summary>
              <div className={styles.description}>
                {photo && <CorporatePhoto photo={photo} />}
                {events.map(event => <E as="p" key={event}>{event}</E>)}
                {href && <Jump href={href}>Профиль предприятия</Jump>}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}
