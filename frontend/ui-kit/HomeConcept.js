'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { partners } from '@/lib/public/partners';
import { BrandPattern, Button, Metric, Photo, TextLink } from './components';
import { Dialog, NewsNotice } from './interactive';
import styles from './home-concept.module.css';

const activities = [
  ['Проектирование', '/photography/stories/asia-workshop.webp'],
  ['Производство электротехнической продукции', '/photography/manufacturers/asia-trafo.webp'],
  ['Строительство', '/photography/projects/petropavlovsk.webp'],
  ['Монтаж и пусконаладка', '/photography/manufacturers/elmo.webp'],
];

function CardRail({ title, children }) {
  const rail = useRef(null);
  function move(direction) {
    const view = rail.current;
    view.scrollBy({ left: direction * view.clientWidth * .8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  return <>
    <div className={styles.railHeading}>
      <h3>{title}</h3>
      <div className={styles.railActions} aria-label={`Листать: ${title}`}>
        <Button tone="secondary" onClick={() => move(-1)} aria-label={`Назад: ${title}`}>←</Button>
        <Button tone="secondary" onClick={() => move(1)} aria-label={`Вперёд: ${title}`}>→</Button>
      </div>
    </div>
    <ul className={styles.rail} ref={rail}>{children}</ul>
  </>;
}

export default function HomeConcept({ industries, equipment, map }) {
  const [industry, setIndustry] = useState(null);
  const [video, setVideo] = useState(false);
  const [news, setNews] = useState('idle');
  const active = industries[industry ?? 0];

  useEffect(() => {
    if (news === 'idle') return;
    const timer = window.setTimeout(() => setNews(news === 'waiting' ? 'shown' : 'idle'), news === 'waiting' ? 800 : 8000);
    return () => window.clearTimeout(timer);
  }, [news]);

  function changeIndustry(direction) {
    setIndustry(index => (index + direction + industries.length) % industries.length);
  }

  return <div className={styles.concept}>
    <div className={styles.hero}>
      <div className={styles.heroCopy}>
        <h3>Инженерные решения для развития страны</h3>
        <p>Энергетика, электротехника и инфраструктура Alageum Electric.</p>
        <div className={styles.actions}>
          <Button href="/company">О группе Alageum</Button>
          <Button tone="secondary" onClick={() => setVideo(true)}>Смотреть видео</Button>
        </div>
      </div>
      <div className={styles.heroPhoto}><Photo src="/photography/projects/nura.webp" alt="Энергетический объект" /></div>
    </div>

    <section className={styles.section}>
      <h3>Компания в цифрах</h3>
      <dl className={styles.metrics}>
        <Metric value="1997" label="Год основания" />
        <Metric value="4500" label="Сотрудников" />
        <Metric value="15" label="Действующих заводов" />
        <Metric value="30+" label="Предприятий" />
      </dl>
      <BrandPattern className={styles.pattern} />
    </section>

    <section className={styles.section}>
      <CardRail title="Направления деятельности">
        {activities.map(([title, image]) => <li key={title}>
          <Link className={styles.card} href="/directions" prefetch={false}>
            <span className={styles.cardPhoto}><Photo src={image} alt="" /></span>
            <span className={styles.cardLabel}>{title}</span>
          </Link>
        </li>)}
      </CardRail>
    </section>

    <section className={styles.section}>
      <h3>Предприятия и офисы на карте</h3>
      {map}
    </section>

    <section className={styles.section}>
      <CardRail title="Что мы поставляем по отраслям">
        {industries.map(({ title, image }, index) => <li key={title}>
          <button className={styles.card} type="button" onClick={() => setIndustry(index)} aria-haspopup="dialog">
            <span className={styles.cardPhoto}><Photo src={image} alt="" /></span>
            <span className={styles.cardLabel}>{title}</span>
          </button>
        </li>)}
      </CardRail>
    </section>

    <section className={styles.section}>
      <CardRail title="Каталог оборудования">
        {equipment.map(({ title, description, image, href }) => <li key={title}>
          <Link className={styles.card} href={href} prefetch={false}>
            <span className={styles.cardPhoto}><Photo src={image} alt="" /></span>
            <span className={styles.cardLabel}>{title}<small>{description}</small></span>
          </Link>
        </li>)}
      </CardRail>
    </section>

    <section className={styles.section}>
      <CardRail title="Партнёры Alageum Electric">
        {partners.map(({ id, name, url }) => <li key={id}>
          <a className={styles.partner} href={url}><Image src={`/partners/${id}.png`} width={130} height={65} alt={name} /></a>
        </li>)}
      </CardRail>
    </section>

    <section className={styles.section}>
      <h3>Новости</h3>
      <div className={styles.actions}>
        <TextLink href="/news">Все новости</TextLink>
        <Button tone="secondary" onClick={() => setNews('waiting')} disabled={news !== 'idle'}>Показать боковую новость</Button>
      </div>
    </section>

    <Dialog title="Видео о группе Alageum Electric" open={video} onClose={() => setVideo(false)}>
      {video && <video className={styles.video} controls playsInline preload="metadata" src="/video/alageum-upscaled-hd.mp4" />}
    </Dialog>
    <Dialog title={active.title} open={industry !== null} onClose={() => setIndustry(null)}>
      <div className={styles.dialogPhoto}><Photo src={active.image} alt="" /></div>
      <div aria-live="polite">
        <p>{active.description}</p>
        <ul className={styles.equipment}>{active.equipment.slice(0, 4).map(([label, slug]) =>
          <li key={slug}><TextLink href={`/catalog/directions/${slug}`}>{label}</TextLink></li>
        )}</ul>
      </div>
      <div className={styles.actions}>
        <Button tone="secondary" onClick={() => changeIndustry(-1)}>← Предыдущая отрасль</Button>
        <Button tone="secondary" onClick={() => changeIndustry(1)}>Следующая отрасль →</Button>
        <TextLink href={active.href}>Подробнее об отрасли</TextLink>
      </div>
    </Dialog>
    {news === 'shown' && <div className={styles.news}>
      <NewsNotice title="Новости Alageum Electric" text="Публикации о предприятиях и проектах группы."
        action={<TextLink href="/news">Перейти к новостям</TextLink>} onClose={() => setNews('idle')} />
    </div>}
  </div>;
}
