'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import { AlageumUI, BrandLogo, BrandPattern, Button, Checkbox, Chip, Disclosure, DocumentLink, Field, MediaCard, Metric, Notice, Photo, TextLink, Timeline } from './components';
import { Carousel, Dialog, NewsNotice } from './interactive';
import HeaderPreview from './HeaderPreview';
import styles from './showcase.module.css';

const sections = [
  ['foundations', 'Фирменный стиль'], ['controls', 'Элементы и формы'], ['header', 'Шапка и меню'],
  ['home', 'Главная и отрасли'], ['catalog', 'Каталог'], ['enterprises', 'Предприятия и карта'],
  ['company', 'Компания и документы'], ['news', 'Новости и баннеры'], ['admin', 'Админка'],
];

function subscribeToSection(callback) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}
const getCurrentSection = () => window.location.hash;
const getInitialSection = () => '';
const palette = [
  ['#CC2531', 'Фирменный красный'], ['#2B2A29', 'Текст'], ['#B3B3B3', 'Фирменный серый'],
  ['#FEFEFE', 'Белый'], ['#EDF0F3', 'Светлая подложка'],
];
const equipment = [
  { title: 'Силовые трансформаторы', category: 'Трансформаторы', description: 'Масляные и сухие трансформаторы', image: '/photography/equipment/category-transformers.webp' },
  { title: 'Комплектные подстанции', category: 'Подстанции', description: 'Блочные и киосковые КТП', image: '/photography/equipment/category-substations.webp' },
  { title: 'Распределительные устройства', category: 'Распределение', description: 'КРУ, КСО и низковольтные устройства', image: '/photography/equipment/category-switchgear.webp' },
];
const industries = [
  { title: 'Энергетика', description: 'Оборудование для генерации, передачи и распределения электроэнергии.', image: '/photography/equipment/category-transformers.webp' },
  { title: 'Промышленность', description: 'Решения для распределительных сетей и электроснабжения промышленных объектов.', image: '/photography/manufacturers/ktz.webp' },
  { title: 'Транспорт', description: 'Трансформаторное и распределительное оборудование для объектов транспортной инфраструктуры.', image: '/photography/equipment/category-switchgear.webp' },
];
const photos = [
  { src: '/photography/manufacturers/asia-trafo.webp', alt: 'Производственная линия Asia Trafo', caption: 'Asia Trafo · производственная линия' },
  { src: '/photography/stories/asia-workshop.webp', alt: 'Конструктор Asia Trafo работает над моделью трансформатора', caption: 'Asia Trafo · конструкторское бюро' },
  { src: '/photography/stories/asia-winding.webp', alt: 'Участок намотки Asia Trafo', caption: 'Asia Trafo · участок намотки' },
];

function Section({ id, title, children }) {
  return <section className={styles.section} id={id}><h2>{title}</h2>{children}</section>;
}

function MapExample({ regions, markers, branches }) {
  const [selected, setSelected] = useState(branches[0]);
  return (
    <div className={styles.mapPanel}>
      <div className={styles.mapSidebar}>
        <h3>Предприятия и офисы</h3>
        <ul>
          {branches.map(branch => <li key={branch.id}>
            <button data-press="" type="button" aria-pressed={branch.id === selected.id} aria-controls="kit-map-contact" onClick={() => setSelected(branch)}>
              <strong>{branch.city}</strong><span>{branch.kind}</span>
            </button>
          </li>)}
        </ul>
      </div>
      <div className={styles.mapCanvas}>
        <svg viewBox="0 0 820 460" role="img" aria-label={`Карта Казахстана. Выбрано: ${selected.city}`}>
          {regions.map(region => <path key={region.name} d={region.path} data-selected={region.name === selected.region} />)}
          {markers.map(({ id, x, y }) => <circle key={id} cx={x} cy={y} r={6} data-selected={selected.id === id} />)}
        </svg>
        <small>Точки обозначают города · © <TextLink href="https://www.openstreetmap.org/copyright">OpenStreetMap</TextLink></small>
      </div>
      <div className={styles.mapDetails} id="kit-map-contact" aria-live="polite">
        <h4>{selected.href ? <a href={selected.href}>{selected.name}</a> : selected.name}</h4>
        <address>{selected.address}</address>
        <a href={`tel:${selected.phone.replace(/[^+\d]/g, '')}`}>{selected.phone}</a>
      </div>
    </div>
  );
}

function FeedbackExample() {
  const [sent, setSent] = useState(false);
  return (
    <form className={styles.form} onInput={() => setSent(false)} onSubmit={event => { event.preventDefault(); setSent(true); }}>
      <Field label="Имя" name="name" placeholder="Как к вам обращаться" required />
      <Field label="Электронная почта" name="email" type="email" placeholder="name@example.kz" required />
      <Field label="Сообщение" kind="textarea" name="message" placeholder="Что вам нужно подобрать?" />
      <div className={styles.cluster}><Button type="submit">Отправить запрос</Button></div>
      <div className={styles.formStatus} role="status">{sent && <Notice tone="success">Пример состояния после отправки.</Notice>}</div>
    </form>
  );
}

function SelectionExamples() {
  const [selected, setSelected] = useState(false);
  const [included, setIncluded] = useState(true);
  return (
    <div className={styles.selectionExamples} role="group" aria-label="Элементы выбора">
      <Checkbox checked={selected} onChange={event => setSelected(event.target.checked)}>Сравнить оборудование</Checkbox>
      <Checkbox checked={included} onChange={event => setIncluded(event.target.checked)}>Только с фотографиями</Checkbox>
      <Checkbox checked={false} disabled>Недоступно для выбора</Checkbox>
    </div>
  );
}

export default function Showcase({ regions, markers, branches, enterprise, navigation }) {
  const currentSection = useSyncExternalStore(subscribeToSection, getCurrentSection, getInitialSection);
  const [industry, setIndustry] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState('Всё оборудование');
  const [news, setNews] = useState(false);
  const [banner, setBanner] = useState(false);
  const [monochrome, setMonochrome] = useState(false);
  const [viewport, setViewport] = useState('auto');
  const [language, setLanguage] = useState('RU');
  const [drafts, setDrafts] = useState({});
  const [emailError, setEmailError] = useState(true);
  const catalogResults = useRef(null);
  const filters = ['Всё оборудование', ...equipment.map(item => item.category)];
  const activeIndustry = industries[industry];
  function selectCategory(category) {
    catalogResults.current.scrollLeft = 0;
    setFilter(category);
  }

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
        <aside className={styles.sidebar}>
          <nav className={styles.desktopNav} aria-label="Разделы UI Kit">
            {sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={currentSection === `#${id}` ? 'location' : undefined}>{label}</a>)}
          </nav>
          <Disclosure className={styles.mobileNav} label="Разделы UI Kit">
            <nav aria-label="Разделы UI Kit">{sections.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-current={currentSection === `#${id}` ? 'location' : undefined}
                onClick={event => { event.currentTarget.closest('details').open = false; }}>{label}</a>
            ))}</nav>
          </Disclosure>
        </aside>
        <main id="main-content" className={styles.content} data-viewport={viewport}>
          <section className={styles.hero} id="top">
            <div className={styles.heroCopy}>
              <h1>UI Kit <span>Alageum</span></h1>
              <p>Компоненты корпоративного сайта</p>
              <Button href="#foundations">Смотреть компоненты</Button>
            </div>
            <div className={styles.heroImage}><Photo src="/photography/manufacturers/asia-trafo.webp" alt="Производственная линия Asia Trafo" /></div>
          </section>

          <Section id="foundations" title="Фирменный стиль">
            <div className={styles.swatches}>
              {palette.map(([value, label]) => <figure key={value}><div style={{ backgroundColor: value }} /><figcaption><strong>{label}</strong><code>{value}</code></figcaption></figure>)}
            </div>
            <div className={styles.typeSample}>
              <div><span className={styles.subtle}>Montserrat · заголовок</span><strong>Энергия производства</strong></div>
              <p>Основной текст интерфейса, подписи, числовые показатели и данные в карточках.</p>
            </div>
            <figure className={styles.patternSample}>
              <figcaption>Фирменный паттерн</figcaption>
              <BrandPattern />
            </figure>
          </Section>

          <Section id="controls" title="Элементы и формы">
            <section className={styles.buttonGuide} aria-labelledby="kit-buttons">
              <h3 id="kit-buttons">Кнопки</h3>
              <ul className={styles.buttonSamples}>
                <li><span>Основная</span><Button href="#catalog">В каталог</Button></li>
                <li><span>Второстепенная</span><Button tone="secondary" href="#enterprises">Предприятия</Button></li>
                <li><span>Текстовая</span><Button tone="text" href="#company">Смотреть документы</Button></li>
                <li><span>Недоступная</span><Button disabled>Отправить</Button></li>
              </ul>
            </section>
            <div className={`${styles.twoCol} ${styles.formExamples}`}>
              <div className={styles.panel}>
                <h3>Поля и выбор</h3>
                <Field label="Тип оборудования" kind="select"
                  options={filters.slice(1).map(label => ({ value: label, label }))} />
                <Field label="Электронная почта" type="email" defaultValue="sales@" required
                  hint="Например, name@example.kz" error={emailError ? 'Введите полный адрес' : undefined}
                  onChange={event => setEmailError(!event.currentTarget.validity.valid)} />
                <SelectionExamples />
              </div>
              <div className={styles.panel}><h3>Обратная связь</h3><FeedbackExample /></div>
            </div>
          </Section>

          <Section id="header" title="Шапка и навигация">
            <HeaderPreview sections={navigation} />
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
              <p className={styles.modalDescription} aria-live="polite">{activeIndustry.description}</p>
              <div className={styles.cluster}>
                <Button tone="secondary" onClick={() => setIndustry((industry + industries.length - 1) % industries.length)}>← Предыдущая</Button>
                <Button tone="secondary" onClick={() => setIndustry((industry + 1) % industries.length)}>Следующая →</Button>
              </div>
            </Dialog>
          </Section>

          <Section id="catalog" title="Каталог">
            <div className={styles.stack}>
              <div className={styles.cluster} aria-label="Категории оборудования">
                {filters.map(item => <Chip key={item} selected={filter === item} onClick={() => selectCategory(item)}>{item}</Chip>)}
              </div>
              <div ref={catalogResults} className={styles.catalogResults} role="region" aria-label="Результаты каталога" tabIndex={0}>
                {equipment.filter(item => filter === filters[0] || item.category === filter).map(({ title, description, image }) => (
                  <MediaCard key={title} title={title} description={description} image={image} />
                ))}
              </div>
              <div className={styles.specs}>
                <h3>Характеристики оборудования</h3>
                <dl><div><dt>Класс напряжения</dt><dd>6–10 кВ</dd></div><div><dt>Тип исполнения</dt><dd>Внутреннее</dd></div><div><dt>Документация</dt><dd><TextLink href="/documents/substations-local-edition.pdf">Каталог подстанций, PDF</TextLink></dd></div></dl>
              </div>
            </div>
          </Section>

          <Section id="enterprises" title="Предприятия и карта">
            <div className={styles.stack}>
              <MapExample regions={regions} markers={markers} branches={branches} />
              <div className={styles.galleryLayout}>
                <article className={styles.facility}>
                  <p>{enterprise.city}</p>
                  <h3><a href={`/manufacturers/${enterprise.id}`}>{enterprise.title}</a></h3>
                  <ul>{enterprise.capabilities.map(value => <li key={value}>{value}</li>)}</ul>
                </article>
                <Carousel slides={photos} label="Фотогалерея предприятия" />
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
                <div className={styles.statePreview}>
                  <div className={styles.sampleLogo}><BrandLogo /></div>
                  <div className={styles.holiday} data-visible={banner} aria-hidden={!banner}>С Новым годом! <strong>Alageum Electric</strong></div>
                  <div className={styles.newsSlot} data-visible={news} inert={!news}>
                    <NewsNotice title="Новости Alageum Electric" text="Новые материалы в разделе новостей компании."
                      onClose={() => setNews(false)} action={<Button tone="text" href="/news">К новостям</Button>} />
                  </div>
                </div>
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
                <div className={styles.selectionExamples}>
                  <Checkbox checked={news} onChange={event => setNews(event.target.checked)}>Боковое окно новостей</Checkbox>
                  <Checkbox checked={monochrome} onChange={event => setMonochrome(event.target.checked)}>Режим «Траур»</Checkbox>
                  <Checkbox checked={banner} onChange={event => setBanner(event.target.checked)}>Баннер «Новый год»</Checkbox>
                </div>
                <Field label="Начало показа баннера" type="datetime-local" />
                <Field label="Окончание показа баннера" type="datetime-local" />
                <Field label="Ссылка на 3D-тур предприятия" type="url" placeholder="https://" />
              </div>
            </div>
          </Section>
          <footer className={styles.footer}>
            <BrandLogo /><Button tone="text" href="#top">К началу</Button>
          </footer>
        </main>
      </div>
    </AlageumUI>
  );
}
