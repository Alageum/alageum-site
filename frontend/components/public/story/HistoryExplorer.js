import E from '@/components/locale/LocaleElement';
import CorporatePhoto from '../CorporatePhoto';
import { Jump } from './Story';
import { companyHistory } from '@/lib/public/company';
import { storyPhotos } from '@/lib/public/story-photography';
import styles from './HistoryExplorer.module.css';

export default function HistoryExplorer() {
  return (
    <div className={styles.timeline}>
      <div className={styles.archive}>
        <p className={styles.archiveYear}>{companyHistory[0].year}</p>
        <E as="p" className={styles.archiveLead}>История Alageum Electric началась с Кентауского трансформаторного завода.</E>
        <CorporatePhoto photo={storyPhotos.history} className={styles.archivePhoto} sizes="(max-width: 800px) 100vw, 34vw" />
      </div>
      <ol className={styles.events} role="list">
        {companyHistory.map(({ year, title, events, href, planned }) => (
          <li key={year}>
            <details className={styles.milestone} name="company-history">
              <summary>
                <span className={styles.year}>{year}</span>
                <span className={styles.label}><E>{title}</E>{planned && <E as="small">В планах</E>}</span>
                <span className={styles.indicator} aria-hidden="true" />
              </summary>
              <div className={styles.description}>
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
