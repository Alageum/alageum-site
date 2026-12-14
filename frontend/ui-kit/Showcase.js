'use client';

import { useState } from 'react';
import { AlageumUI, BrandLogo, Button, Chip, DocumentLink, Field, MediaCard, Metric, Notice, Photo, Timeline } from './components';
import { Carousel, Dialog, NewsNotice } from './interactive';
import styles from './showcase.module.css';

const sections = [
  ['foundations', 'Фирменный стиль'], ['controls', 'Элементы и формы'], ['header', 'Шапка и меню'],
  ['home', 'Главная и отрасли'], ['catalog', 'Каталог'], ['enterprises', 'Предприятия и карта'],
  ['company', 'Компания и документы'], ['news', 'Новости и баннеры'], ['admin', 'Админка'],
];
const palette = [
  ['#CC2531', 'Фирменный красный'], ['#2B2A29', 'Текст'], ['#B3B3B3', 'Фирменный серый'],
  ['#FEFEFE', 'Белый'], ['#EDF0F3', 'Светлая подложка'],
];
const equipment = [
  { title: 'Силовые трансформаторы', meta: 'Трансформаторы', description: 'Решения для электрических сетей и промышленных объектов.', image: '/photography/equipment/category-transformers.webp' },
  { title: 'Комплектные подстанции', meta: 'Подстанции', description: 'Оборудование для приёма и распределения электроэнергии.', image: '/photography/equipment/category-substations.webp' },
  { title: 'Распределительные устройства', meta: 'Распределение', description: 'Комплектные устройства среднего напряжения.', image: '/photography/equipment/category-switchgear.webp' },
];
const industries = [
  { title: 'Энергетика', description: 'Оборудование для генерации, передачи и распределения электроэнергии.', image: '/photography/equipment/category-transformers.webp' },
  { title: 'Промышленность', description: 'Решения для распределительных сетей и электроснабжения промышленных объектов.', image: '/photography/manufacturers/ktz.webp' },
  { title: 'Транспорт', description: 'Трансформаторное и распределительное оборудование для объектов транспортной инфраструктуры.', image: '/photography/equipment/category-switchgear.webp' },
];
const photos = [
  { src: '/photography/manufacturers/asia-trafo.webp', alt: 'Производственная линия Asia Trafo', caption: 'Asia Trafo · производственная линия' },
  { src: '/photography/stories/asia-workshop.webp', alt: 'Цех Asia Trafo', caption: 'Asia Trafo · производственный цех' },
  { src: '/photography/stories/asia-winding.webp', alt: 'Участок намотки Asia Trafo', caption: 'Asia Trafo · участок намотки' },
];
const branches = [
  { id: 'astana', title: 'Астана', description: 'Офис продаж', region: 'Akmola Region' },
  { id: 'almaty', title: 'Алматы', description: 'Офис продаж', region: 'Almaty Region' },
  { id: 'kentau', title: 'Туркестанская область', description: 'Кентауский трансформаторный завод', region: 'Turkistan Region' },
];

function Section({ id, title, children }) {
  return <section className={styles.section} id={id}><h2>{title}</h2>{children}</section>;
}

function HeaderExamples() {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState(0);
  const groups = [['Трансформаторы', 'Силовые масляные', 'Сухие', 'Измерительные'], ['Подстанции', 'Блочные КТП', 'Киосковые КТП'], ['Распределение', 'КРУ', 'КСО', 'НКУ']];
  return (
    <div className={styles.stack}>
      <div className={styles.cluster}>
        <Chip selected={!compact} onClick={() => setCompact(false)}>Полная шапка</Chip>
        <Chip selected={compact} onClick={() => setCompact(true)}>Компактная шапка</Chip>
      </div>
      <div className={styles.headerSample} data-compact={compact}>
        <div className={styles.headerIdentity}><BrandLogo compact={compact} /></div>
        <nav className={styles.headerMenu} aria-label="Пример меню сайта">
          <a href="#home">О компании</a><a href="#home">Направления</a><a href="#enterprises">Предприятия</a>
          <button type="button" aria-expanded={open} aria-controls="kit-catalog-menu" onClick={() => setOpen(!open)}>Каталог</button>
          <a href="#home">Отрасли</a><a href="#controls">Контакты</a>
        </nav>
        <div className={styles.headerUtilities}><a href="#controls" aria-label="Обратная связь">☎</a><span>RU</span></div>
      </div>
      {open && <div className={styles.menuPanel} id="kit-catalog-menu">
        <div className={styles.menuGroups} aria-label="Группы каталога">
          {groups.map(([label], index) => <button key={label} type="button" aria-pressed={index === group} onPointerEnter={() => setGroup(index)} onFocus={() => setGroup(index)} onClick={() => setGroup(index)}>{label}</button>)}
        </div>
        <div className={styles.menuLinks}>
          {groups[group].slice(1).map(label => <a href="#catalog" key={label} onClick={() => setOpen(false)}>{label}</a>)}
          <a href="/documents/substations-local-edition.pdf" target="_blank" rel="noreferrer">Каталог подстанций <strong>PDF</strong></a>
        </div>
      </div>}
    </div>
  );
}

function MapExample({ regions, markers }) {
  const [selected, setSelected] = useState(branches[0]);
  return (
    <div className={styles.mapPanel}>
      <div className={styles.mapSidebar}>
        <h3>Предприятия и офисы</h3>
        {branches.map(branch => <Chip key={branch.id} selected={branch.id === selected.id} onClick={() => setSelected(branch)}>{branch.title}</Chip>)}
      </div>
      <div className={styles.mapCanvas}>
        <svg viewBox="0 0 820 460" role="img" aria-label={`Карта Казахстана. Выбрано: ${selected.title}`}>
          {regions.map(region => <path key={region.name} d={region.path} data-selected={region.name === selected.region} />)}
          {markers.map(({ id, x, y }) => <circle key={id} cx={x} cy={y} r={selected.id === id ? 8 : 5} data-selected={selected.id === id} />)}
        </svg>
        <div className={styles.mapDetails} aria-live="polite"><strong>{selected.title}</strong><p>{selected.description}</p></div>
        <small>Пример выделения области. Границы карты © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></small>
      </div>
    </div>
  );
}

function FeedbackExample() {
  const [sent, setSent] = useState(false);
  return (
    <form className={styles.form} onSubmit={event => { event.preventDefault(); setSent(true); }}>
      <Field label="Имя" name="name" placeholder="Как к вам обращаться" required />
      <Field label="Электронная почта" name="email" type="email" placeholder="name@example.kz" required />
      <Field label="Сообщение" kind="textarea" name="message" placeholder="Что вам нужно подобрать?" />
      <div className={styles.cluster}><Button type="submit">Отправить запрос</Button></div>
      {sent && <div role="status"><Notice tone="success">Пример состояния после отправки.</Notice></div>}
    </form>
  );
}

export default function Showcase({ regions, markers }) {
  const [industry, setIndustry] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState('Всё оборудование');
  const [news, setNews] = useState(false);
  const [banner, setBanner] = useState(false);
  const [monochrome, setMonochrome] = useState(false);
  const [viewport, setViewport] = useState('auto');
  const [language, setLanguage] = useState('RU');
  const [drafts, setDrafts] = useState({});
  const filters = ['Всё оборудование', ...equipment.map(item => item.meta)];
  const activeIndustry = industries[industry];

  return (
    <AlageumUI className={styles.workbench}>
      <header className={styles.topbar}>
        <a href="#top" aria-label="К началу UI Kit"><BrandLogo /></a>
        <div className={styles.topbarTools} aria-label="Ширина предпросмотра">
          <Chip selected={viewport === 'auto'} onClick={() => setViewport('auto')}>Авто</Chip>
          <Chip selected={viewport === 'mobile'} onClick={() => setViewport('mobile')}>Телефон</Chip>
        </div>
      </header>
      <div className={styles.layout}>
        <aside className={styles.sidebar}><nav aria-label="Разделы UI Kit">
          {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav></aside>
        <main id="main-content" className={styles.content} data-viewport={viewport}>
          <section className={styles.hero} id="top">
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Alageum Electric</p>
              <h1>UI Kit<br />Alageum</h1>
              <p>Фирменные компоненты сайта. От кнопки и поля ввода до каталога и карты предприятий.</p>
              <Button href="#foundations">Смотреть компоненты</Button>
            </div>
            <div className={styles.heroImage}><Photo src="/photography/stories/asia-workshop.webp" alt="Производственный цех Asia Trafo" /></div>
          </section>

          <Section id="foundations" title="Фирменный стиль">
            <div className={styles.swatches}>
              {palette.map(([value, label]) => <figure key={value}><div style={{ backgroundColor: value }} /><figcaption><strong>{label}</strong><code>{value}</code></figcaption></figure>)}
            </div>
            <div className={styles.typeSample}>
              <div><span className={styles.subtle}>Montserrat · заголовок</span><strong>Энергия производства</strong></div>
              <p>Основной текст интерфейса, подписи, числовые показатели и данные в карточках.</p>
            </div>
          </Section>

          <Section id="controls" title="Элементы и формы">
            <div className={styles.twoCol}>
              <div className={styles.panel}>
                <h3>Кнопки и состояния</h3>
                <div className={styles.cluster}>
                  <Button href="#catalog">В каталог</Button><Button tone="secondary" href="#enterprises">Предприятия</Button><Button disabled>Недоступно</Button>
                </div>
                <div className={styles.stack}><Notice>Справочные параметры уточняются при заказе.</Notice><Notice tone="error">Проверьте адрес электронной почты.</Notice></div>
                <Field label="Поле с ошибкой" type="email" defaultValue="sales@" error="Введите полный адрес" />
              </div>
              <div className={styles.panel}><h3>Обратная связь</h3><FeedbackExample /></div>
            </div>
          </Section>

          <Section id="header" title="Шапка и навигация">
            <HeaderExamples />
          </Section>

          <Section id="home" title="Главная и отрасли">
            <div className={styles.stack}>
              <div className={styles.panel}><h3>Компания в цифрах</h3><dl className={styles.threeCol}>
                <Metric value="1997" label="Начало истории группы" /><Metric value="400+" label="Наименований продукции КТЗ" /><Metric value="500 МВА" label="Мощность трансформаторов Asia Trafo" />
              </dl></div>
              <div className={styles.threeCol}>
                {industries.map((item, index) => <MediaCard key={item.title} {...item} action="Смотреть решения" onAction={() => { setIndustry(index); setDialogOpen(true); }} />)}
              </div>
            </div>
            <Dialog title={activeIndustry.title} open={dialogOpen} onClose={() => setDialogOpen(false)}>
              <div className={styles.modalImage}><Photo src={activeIndustry.image} alt="" /></div>
              <p>{activeIndustry.description}</p>
              <div className={styles.cluster}>
                <Button tone="secondary" onClick={() => setIndustry((industry + industries.length - 1) % industries.length)}>← Предыдущая</Button>
                <Button tone="secondary" onClick={() => setIndustry((industry + 1) % industries.length)}>Следующая →</Button>
              </div>
            </Dialog>
          </Section>

          <Section id="catalog" title="Каталог">
            <div className={styles.stack}>
              <div className={styles.cluster} aria-label="Категории оборудования">
                {filters.map(item => <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>{item}</Chip>)}
              </div>
              <div className={styles.threeCol}>
                {equipment.filter(item => filter === filters[0] || item.meta === filter).map(item => <MediaCard key={item.title} {...item} />)}
              </div>
              <div className={styles.specs}>
                <h3>Характеристики оборудования</h3>
                <dl><div><dt>Класс напряжения</dt><dd>6–10 кВ</dd></div><div><dt>Тип исполнения</dt><dd>Внутреннее</dd></div><div><dt>Документация</dt><dd><a href="/documents/substations-local-edition.pdf">Каталог подстанций, PDF</a></dd></div></dl>
              </div>
            </div>
          </Section>

          <Section id="enterprises" title="Предприятия и карта">
            <div className={styles.stack}>
              <MapExample regions={regions} markers={markers} />
              <div className={styles.galleryLayout}>
                <Carousel slides={photos} label="Фотогалерея предприятия" />
                <MediaCard title="Asia Trafo" description="Силовые трансформаторы и реакторы" meta="Шымкент" href="/manufacturers/asia-trafo" />
              </div>
            </div>
          </Section>

          <Section id="company" title="Компания и документы">
            <div className={styles.twoCol}>
              <div className={styles.panel}>
                <h3>История группы</h3>
                <Timeline entries={[
                  { year: '1997', title: 'Начало Alageum Electric', description: 'История группы началась с Кентауского трансформаторного завода.' },
                  { year: '2019', title: 'Asia Trafo в Шымкенте', description: 'В Шымкенте запустили производство высоковольтного трансформаторного оборудования.' },
                  { year: '2021', title: 'Запуск ПЭТЗ', description: 'Петропавловский электротехнический завод начал работу в специальной экономической зоне «Qyzyljar».' },
                ]} />
              </div>
              <div className={styles.panel}>
                <h3>Документы</h3>
                <DocumentLink title="Имиджевый каталог" description="Alageum Electric" href="/documents/alageum-group-2024.pdf" />
                <DocumentLink title="Референс-лист Asia Trafo" description="Поставки за 2019–2023 годы" href="/documents/asia-trafo-references-2019-2023.pdf" />
              </div>
            </div>
          </Section>

          <Section id="news" title="Новости и баннеры">
            <div className={styles.twoCol}>
              <MediaCard title="Новости компании и её предприятий" description="Публикации о производстве, проектах и развитии Alageum Electric." image="/photography/news/domestic-production.jpg" href="/news" />
              <div className={styles.panel} data-monochrome={monochrome}>
                <h3>Состояния на сайте</h3>
                <div className={styles.cluster}>
                  <Chip selected={news} onClick={() => setNews(!news)}>Новости сбоку</Chip>
                  <Chip selected={banner} onClick={() => setBanner(!banner)}>Новый год</Chip>
                  <Chip selected={monochrome} onClick={() => setMonochrome(!monochrome)}>Траур</Chip>
                </div>
                {banner && <div className={styles.holiday}>С Новым годом! <strong>Alageum Electric</strong></div>}
                <div className={styles.sampleLogo}><BrandLogo /></div>
                {news && <NewsNotice title="Новости Alageum Electric" text="Новые материалы в разделе новостей компании."
                  onClose={() => setNews(false)} action={<Button tone="secondary" href="/news">К новостям</Button>} />}
              </div>
            </div>
          </Section>

          <Section id="admin" title="Админка">
            <div className={styles.twoCol}>
              <div className={styles.panel}>
                <h3>Редактор новости</h3>
                <div className={styles.cluster} aria-label="Язык новости">
                  {['RU', 'KZ', 'EN', 'CN', 'UZ'].map(item => <Chip key={item} selected={language === item} onClick={() => setLanguage(item)}>{item}</Chip>)}
                </div>
                <div className={styles.stack}>
                  <Field label={`Заголовок (${language})`} placeholder="Заголовок публикации" value={drafts[language]?.title ?? ''}
                    onChange={event => setDrafts({ ...drafts, [language]: { ...drafts[language], title: event.target.value } })} />
                  <Field label="Текст новости" kind="textarea" placeholder="Текст для выбранного языка" value={drafts[language]?.body ?? ''}
                    onChange={event => setDrafts({ ...drafts, [language]: { ...drafts[language], body: event.target.value } })} />
                </div>
              </div>
              <div className={styles.panel}>
                <h3>Настройки сайта</h3>
                <label className={styles.toggle}><input type="checkbox" checked={news} onChange={event => setNews(event.target.checked)} /> Боковое окно новостей</label>
                <label className={styles.toggle}><input type="checkbox" checked={monochrome} onChange={event => setMonochrome(event.target.checked)} /> Режим «Траур»</label>
                <label className={styles.toggle}><input type="checkbox" checked={banner} onChange={event => setBanner(event.target.checked)} /> Баннер «Новый год»</label>
                <Field label="Начало показа баннера" type="datetime-local" />
                <Field label="Окончание показа баннера" type="datetime-local" />
                <Field label="Ссылка на 3D-тур предприятия" type="url" placeholder="https://" />
              </div>
            </div>
          </Section>
          <footer className={styles.footer}><BrandLogo /><Button tone="ghost" href="#top">К началу</Button></footer>
        </main>
      </div>
    </AlageumUI>
  );
}
