'use client';

import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import E from '@/components/locale/LocaleElement';
import { storyPhotos } from '@/lib/public/story-photography';
import styles from './AwardGallery.module.css';

// Individual frames from the group's original 951 × 367 archive image.
const trophies = [
  ['Алтын сапа', [679, 6, 112, 202], '25 декабря 2012 года Кентауский трансформаторный завод получил премию Президента Казахстана «Алтын сапа» в номинации «Лучшее предприятие производственного назначения» среди крупных предприятий.'],
  ['Медаль в футляре', [7, 105, 82, 102]],
  ['Кубок со звездой', [117, 8, 118, 199]],
  ['Кубок с голубой лентой', [267, 18, 83, 188]],
  ['Награда с медальоном', [393, 5, 97, 201]],
  ['Кубок с лентой', [523, 23, 124, 184]],
];

const documents = [
  ['Диплом «Алтын сапа»', [446, 215, 112, 141], 'На дипломе указано название премии «Алтын сапа». Год вручения на архивном кадре не читается.'],
  ['Сертификат конкурса 2010 года', [0, 215, 97, 141], 'На сертификате видны дата конкурса и отметка о третьем месте.'],
  ['Диплом в голубой рамке', [104, 215, 109, 141]],
  ['Диплом Кентауского трансформаторного завода', [212, 215, 107, 141]],
  ['Диплом лауреата', [324, 215, 114, 141]],
  ['Свидетельство Alageum Electric', [569, 215, 107, 141]],
  ['Диплом в деревянной рамке', [683, 215, 109, 141]],
  ['Благодарственное письмо', [796, 35, 145, 107]],
  ['Наградной диплом', [797, 145, 145, 96]],
  ['Диплом в красной рамке', [795, 250, 146, 106]],
];

const groups = [
  ['Кубки и награды', trophies.slice(1)],
  ['Дипломы и сертификаты', documents],
];

const archiveItems = [...trophies, ...documents];

function AwardPicture({ crop: [x, y, cropWidth, cropHeight] }) {
  const { path, width, height } = storyPhotos.recognition;

  return <svg viewBox={`0 0 ${cropWidth} ${cropHeight}`} aria-hidden="true">
    <svg width={cropWidth} height={cropHeight} overflow="hidden">
      <image href={path} x={-x} y={-y} width={width} height={height} />
    </svg>
  </svg>;
}

export default function AwardGallery() {
  const [collection, setCollection] = useState(0);
  const [awardIndex, setAwardIndex] = useState(0);
  const dialog = useRef(null);
  const opener = useRef(null);
  const titleId = useId();
  const [featuredTitle, featuredCrop, featuredDetails] = trophies[0];
  const [title, crop, details] = archiveItems[awardIndex];

  function openAward(event, item) {
    opener.current = event.currentTarget;
    flushSync(() => setAwardIndex(archiveItems.indexOf(item)));
    dialog.current.showModal();
  }

  function move(offset) {
    setAwardIndex(index => (index + offset + archiveItems.length) % archiveItems.length);
  }

  return <div className={styles.gallery}>
    <article className={styles.feature}>
      <button type="button" className={styles.featureImage} onClick={event => openAward(event, trophies[0])}
        aria-haspopup="dialog" aria-label="Рассмотреть кубок «Алтын сапа»">
        <AwardPicture crop={featuredCrop} />
        <span aria-hidden="true">↗</span>
      </button>
      <div className={styles.featureCopy}>
        <time dateTime="2012-12-25">2012</time>
        <E as="h3">{`«${featuredTitle}»`}</E>
        <E as="p">{featuredDetails}</E>
        <E as="button" type="button" onClick={event => openAward(event, trophies[0])} aria-haspopup="dialog">Рассмотреть кубок <span aria-hidden="true">↗</span></E>
      </div>
    </article>

    <div className={styles.collection}>
      <E as="div" className={styles.filters} role="group" aria-label="Виды наград">
        {groups.map(([heading], index) => (
          <E as="button" type="button" key={heading} aria-pressed={collection === index} onClick={() => setCollection(index)}>{heading}</E>
        ))}
      </E>
      <E as="ul" className={styles.items} aria-label={groups[collection][0]}>
        {groups[collection][1].map(item => (
          <li key={item[0]}>
            <button type="button" className={styles.card} aria-haspopup="dialog" onClick={event => openAward(event, item)}>
              <span className={styles.picture}><AwardPicture crop={item[1]} /></span>
              <span className={styles.caption}><E>{item[0]}</E><span aria-hidden="true">↗</span></span>
            </button>
          </li>
        ))}
      </E>
    </div>

    <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId}
      onClose={() => opener.current?.focus({ preventScroll: true })}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }}>
      <div className={styles.viewer}>
        <div className={styles.viewerHeader}>
          <E as="p">Архив наград</E>
          <E as="button" type="button" className={styles.close} aria-label="Закрыть просмотр" onClick={() => dialog.current.close()}>×</E>
        </div>
        <div className={styles.viewerBody}>
          <div className={styles.viewerImage}><AwardPicture crop={crop} /></div>
          <div className={styles.viewerText} aria-live="polite">
            <E as="h3" id={titleId}>{title}</E>
            <E as="p">{details ?? 'Кадр из архива Alageum Electric. Надпись на оригинале читается частично.'}</E>
          </div>
        </div>
        <div className={styles.viewerControls}>
          <E as="button" type="button" aria-label="Предыдущая награда" onClick={() => move(-1)}>←</E>
          <span>{awardIndex + 1} / {archiveItems.length}</span>
          <E as="button" type="button" aria-label="Следующая награда" onClick={() => move(1)}>→</E>
        </div>
      </div>
    </dialog>
  </div>;
}
