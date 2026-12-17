'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { partners } from '@/lib/public/partners';
import { Button, Metric, Photo, TextLink } from './components';
import { Dialog, NewsNotice } from './interactive';
import styles from './home-concept.module.css';

const activities = [
  ['Энергетика', 'Проектирование, строительство и модернизация энергетической инфраструктуры', '/directions', 'M14 2 3 14h7l-1 8 12-13h-8z'],
  ['Электротехника', 'Производство электротехнического оборудования', '/catalog', 'm2 7 10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5'],
  ['Инфраструктура', 'Комплексные решения для промышленных и гражданских объектов', '/projects', 'M3 22V6l10-4v20M13 9l8 3v10M7 9v1m0 3v1m0 3v1m10-3v1m0 3v1'],
  ['Устойчивое развитие', 'Ответственный бизнес и вклад в развитие Казахстана', '/company/social', 'M21 3C8 2 2 6 4 16c10 6 18-1 17-13ZM2 22 16 8'],
];

const navigation = [
  ['О компании', '/company', [['История', '/company#history'], ['Руководство', '/company/team'], ['Предприятия', '/manufacturers']]],
  ['Направления', '/directions', activities.map(([title, , href]) => [title, href])],
  ['Проекты', '/projects'],
  ['Устойчивое развитие', '/company/social'], ['Карьера', '/careers'], ['Пресс-центр', '/news'],
];

function Icon({ path }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={path} /></svg>;
}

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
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
      <header className={styles.heroHeader}>
        <Link className={styles.wordmark} href="/" aria-label="Alageum Electric — главная" prefetch={false}>alageum</Link>
        <nav id="concept-navigation" aria-label="Навигация макета главной" data-open={menuOpen}>
          {navigation.map(([label, href, children]) => <div key={href} className={styles.navItem}>
            <Link href={href} prefetch={false}>{label}</Link>
            {children && <div>{children.map(([name, url]) =>
              <Link key={name} href={url} prefetch={false}>{name}</Link>
            )}</div>}
          </div>)}
        </nav>
        <div className={styles.tools}>
          <button type="button" onClick={() => setSearch(true)} aria-label="Поиск по разделам"><Icon path="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6" /></button>
          <details>
            <summary aria-label="Язык сайта"><Icon path="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z" /> RU</summary>
            <div>{[['Русский','/'],['Қазақша','/kk'],['English','/en'],['中文','/zh'],['Oʻzbekcha','/uz']].map(([label, href]) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}</div>
          </details>
          <Link className={styles.contact} href="/contacts" prefetch={false}>Связаться <span aria-hidden="true">↗</span></Link>
          <button className={styles.menuToggle} type="button" aria-label="Меню" aria-controls="concept-navigation"
            aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <Icon path={menuOpen ? 'M5 5l14 14M19 5 5 19' : 'M3 5h18M3 12h18M3 19h18'} />
          </button>
        </div>
      </header>
      <div className={styles.heroPhoto}>
        <Photo src="/ui-kit/panorama.webp" alt="Панорама подстанции Alageum" sizes="100vw" />
      </div>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>Группа компаний Alageum</p>
        <h1>Инженерные<br />решения<br />для развития страны</h1>
        <p className={styles.intro}>Казахстанский промышленно-инжиниринговый холдинг в энергетике, электротехнике и инфраструктуре</p>
        <div className={styles.actions}>
          <Button className={styles.heroAction} href="/company">О группе Alageum <span aria-hidden="true">↗</span></Button>
          <Button tone="ghost" className={styles.play} onClick={() => setVideo(true)}><span aria-hidden="true">▶</span>Смотреть видео</Button>
        </div>
      </div>
    </div>

    <section className={styles.metricsSection} aria-label="Компания в цифрах">
      <dl className={styles.metrics}>
        <Metric value="1997" label="Год основания" />
        <Metric value="4500" label="Сотрудников" />
        <Metric value="15" label="Действующих заводов" />
        <Metric value="30+" label="Предприятий" />
      </dl>
    </section>

    <section className={`${styles.section} ${styles.activitySection}`}>
      <p className={styles.eyebrow}>Наши направления</p>
      <div className={styles.railHeading}>
        <h3>Ключевые сферы деятельности</h3>
        <Link href="/directions">Все направления　↗</Link>
      </div>
      <div className={styles.activities}>
        {activities.map(([title, description, href, path]) =>
          <Link key={title} className={styles.activity} href={href} prefetch={false}>
            <span className={styles.activityPhoto} />
            <span className={styles.activityBody}>
              <Icon path={path} />
              <strong>{title}</strong>
              <small>{description}</small>
              <span className={styles.cardArrow} aria-hidden="true">→</span>
            </span>
          </Link>
        )}
      </div>
    </section>

    <section className={styles.about}>
      <p className={styles.eyebrow}>О компании</p>
      <h3>Alageum — развитие<br />через технологии</h3>
      <p>Создаём инженерные решения, которые укрепляют энергетическую безопасность, промышленный потенциал и качество жизни в Казахстане.</p>
      <Button className={styles.heroAction} href="/company">Подробнее о компании　↗</Button>
    </section>

    <Dialog title="Поиск по разделам" open={search} onClose={() => setSearch(false)}>
      <div className={styles.search}>
        <input value={query} onChange={event => setQuery(event.target.value)} aria-label="Название раздела" placeholder="Найти раздел" />
        {[...navigation, ['Каталог', '/catalog'], ['Предприятия', '/manufacturers'], ['Контакты', '/contacts']]
          .filter(([title]) => title.toLowerCase().includes(query.trim().toLowerCase()))
          .map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        <p>Разделов не найдено</p>
      </div>
    </Dialog>

    <section className={styles.section}>
      <h3>Предприятия и офисы на карте</h3>
      {map}
    </section>

    <section className={styles.section}>
      <CardRail title="Что мы поставляем по отраслям">
        {industries.map(({ title, image }, index) => <li key={title}>
          <button className={styles.card} type="button" onClick={() => setIndustry(index)} aria-haspopup="dialog">
            <span className={styles.cardPhoto}><Photo src={image} alt="" /></span>
            <span className={styles.cardLabel}>{title}<span className={styles.cardArrow} aria-hidden="true">→</span></span>
          </button>
        </li>)}
      </CardRail>
    </section>

    <section className={styles.section}>
      <CardRail title="Каталог оборудования">
        {equipment.map(({ title, description, image, href }) => <li key={title}>
          <Link className={styles.card} href={href} prefetch={false}>
            <span className={styles.cardPhoto}><Photo src={image} alt="" /></span>
            <span className={styles.cardLabel}>{title}<small>{description}</small><span className={styles.cardArrow} aria-hidden="true">↗</span></span>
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
