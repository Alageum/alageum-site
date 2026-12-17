'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Button, Photo } from './components';
import styles from './ui.module.css';

export function Dialog({ title, open, onClose, children }) {
  const ref = useRef(null);
  const heading = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`${styles.scope} ${styles.dialog}`} aria-labelledby={heading} onClose={onClose}>
      <div className={styles.dialogTop}>
        <h3 id={heading}>{title}</h3>
        <Button className={styles.iconButton} tone="secondary" aria-label="Закрыть окно" onClick={() => ref.current.close()}>×</Button>
      </div>
      {children}
    </dialog>
  );
}

export function Carousel({ slides, label }) {
  const ref = useRef(null);
  const id = useId();
  const [index, setIndex] = useState(0);
  function move(next) {
    const view = ref.current;
    const target = Math.max(0, Math.min(next, slides.length - 1));
    const slide = view.children[target];
    view.scrollTo({ left: slide.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  if (!slides.length) return null;
  return (
    <section className={styles.carousel} aria-label={label}>
      <div id={id} className={styles.carouselTrack} ref={ref} tabIndex={0} aria-label="Фотографии"
        onScroll={event => setIndex(Math.max(0, Math.min(slides.length - 1, Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))))}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          move(index + (event.key === 'ArrowLeft' ? -1 : 1));
        }}>
        {slides.map(({ src, alt, caption }) => (
          <figure className={styles.slide} key={src}>
            <div className={styles.slideVisual}><Photo src={src} alt={alt} /></div>
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        ))}
      </div>
      <div className={styles.carouselControls}>
        <span aria-live="polite">{index + 1} / {slides.length}</span>
        <Button className={styles.iconButton} tone="secondary" disabled={index === 0} aria-controls={id} aria-label="Предыдущая фотография" onClick={() => move(index - 1)}>←</Button>
        <Button className={styles.iconButton} tone="secondary" disabled={index === slides.length - 1} aria-controls={id} aria-label="Следующая фотография" onClick={() => move(index + 1)}>→</Button>
      </div>
    </section>
  );
}

export function NewsNotice({ title, text, action, onClose }) {
  return (
    <aside className={styles.newsNotice} aria-label="Уведомление о новости">
      <div className={styles.dialogTop}><h3>{title}</h3><Button tone="secondary" className={styles.iconButton} onClick={onClose} aria-label="Закрыть уведомление">×</Button></div>
      <p>{text}</p>
      {action}
    </aside>
  );
}
