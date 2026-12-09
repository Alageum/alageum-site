'use client';

import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import E from '@/components/locale/LocaleElement';
import Image from '@/components/locale/LocaleImage';
import { storyPhotos } from '@/lib/public/story-photography';
import styles from './AwardGallery.module.css';

import { trophies as staticTrophies, awardDocuments } from '@/lib/public/award-data';
import { coverPath } from '@/lib/public/site-editor-media';

function AwardPicture({ crop, photo, title }) {
  const path = coverPath(photo);
  if (path) return <Image src={path} width={photo.width} height={photo.height} alt={title} unoptimized />;
  if (!crop) return null;
  const [x, y, cropWidth, cropHeight] = crop;
  const archive = storyPhotos.recognition;

  return <svg viewBox={`0 0 ${cropWidth} ${cropHeight}`} aria-hidden="true">
    <svg width={cropWidth} height={cropHeight} overflow="hidden">
      <image href={archive.path} x={-x} y={-y} width={archive.width} height={archive.height} />
    </svg>
  </svg>;
}

export default function AwardGallery({ records = null }) {
  const originalCrops = [...staticTrophies, ...awardDocuments];
  const toCard = record => {
    const index = /^award-(\d+)$/.exec(record.slug)?.[1];
    return [record.title, originalCrops[index]?.[1], record.description, record.photo, record.year];
  };
  const trophies = records === null ? staticTrophies : records.filter(item => item.group === 'Кубки и награды').map(toCard);
  const documents = records === null ? awardDocuments : records.filter(item => item.group === 'Дипломы и сертификаты').map(toCard);
  const featured = trophies[0] || documents[0];
  const groups = [['Кубки и награды', trophies.slice(1)], ['Дипломы и сертификаты', documents]];
  const archiveItems = [...trophies, ...documents];
  const [collection, setCollection] = useState(0);
  const [awardIndex, setAwardIndex] = useState(0);
  const dialog = useRef(null);
  const opener = useRef(null);
  const titleId = useId();
  if (!featured) return null;
  const [featuredTitle, featuredCrop, featuredDetails, featuredPhoto, featuredYear] = featured;
  const [title, crop, details, photo] = archiveItems[awardIndex] || featured;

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
      <button type="button" className={styles.featureImage} onClick={event => openAward(event, featured)}
        aria-haspopup="dialog" aria-label={`Рассмотреть награду «${featuredTitle}»`}>
        <AwardPicture crop={featuredCrop} photo={featuredPhoto} title={featuredTitle} />
        <span aria-hidden="true">↗</span>
      </button>
      <div className={styles.featureCopy}>
        {(featuredYear || records === null) && <time>{featuredYear || '2012'}</time>}
        <E as="h3">{`«${featuredTitle}»`}</E>
        <E as="p">{featuredDetails}</E>
        <E as="button" type="button" onClick={event => openAward(event, featured)} aria-haspopup="dialog">Рассмотреть награду <span aria-hidden="true">↗</span></E>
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
              <span className={styles.picture}><AwardPicture crop={item[1]} photo={item[3]} title={item[0]} /></span>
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
          <div className={styles.viewerImage}><AwardPicture crop={crop} photo={photo} title={title} /></div>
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
