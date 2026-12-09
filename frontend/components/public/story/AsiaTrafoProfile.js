import { ChapterNav, Hero, Jump, Section, Story } from '@/components/public/story/Story';
import { PhotoEssay } from '@/components/public/story/Visuals';
import { factoryPhotoEssays } from '@/lib/public/engineering-photography';
import { getManufacturerPhoto } from '@/lib/public/photography';
import './enterprise-profile.css';

export const asiaTrafoLead = "Крупнейший в Центральной Азии завод по производству высоковольтного трансформаторного оборудования, входящий в состав группы компаний Alageum Electric.";
const overview = [
  "Завод Asia Trafo был открыт в декабре 2018 года в индустриальной зоне «Тассай» города Шымкента. Создание предприятия позволило освоить в Казахстане производство высоковольтного трансформаторного оборудования, сократить зависимость от импорта и расширить экспортный потенциал отечественной электротехнической промышленности.",
  "Сегодня Asia Trafo специализируется на разработке и производстве силовых масляных трансформаторов, автотрансформаторов и шунтирующих реакторов классов напряжения 110, 220 и 500 кВ. Предприятие расширяет номенклатуру продукции, освоив производство комплектных распределительных устройств с элегазовой изоляцией (КРУЭ) и комплектующих для открытых распределительных устройств (ОРУ).",
  "Завод располагает собственной инженерно-конструкторской базой, современным технологическим оборудованием и высоковольтной испытательной лабораторией. Полный производственный цикл охватывает все этапы от проектирования и изготовления оборудования до испытаний и последующего сервисного обслуживания.",
  "Продукция Asia Trafo применяется при строительстве, реконструкции и модернизации магистральных электрических сетей, подстанций, объектов традиционной и возобновляемой энергетики, промышленных и нефтегазовых предприятий Казахстана и зарубежных стран.",
];

const facts = [
  ["> 15 000 МВА в год", "Проектная производственная мощность предприятия"],
  ["110, 220, 500 кВ", "Классы напряжения выпускаемых трансформаторов и автотрансформаторов"],
  ["До 500 МВА", "Номинальная мощность выпускаемых трансформаторов и автотрансформаторов."],
];

const technologies = [
  ["Проектирование и инженерные разработки", "Оборудование проектируется с учетом индивидуальных технических требований заказчика. При разработке применяются трехмерное и математическое моделирование, электромагнитные, тепловые, механические и динамические расчеты."],
  ["Современные технологии производства", "Завод оснащен современным оборудованием для изготовления магнитопроводов, обмоток, металлоконструкций и сборки трансформаторов. Цифровая система управления производством охватывает все этапы от разработки конструкторской документации до выпуска и отгрузки готовой продукции."],
  ["Испытания и контроль качества", "На предприятии функционирует собственная высоковольтная испытательная лаборатория, оснащенная оборудованием немецкой компании HIGHVOLT. Выпускаемая продукция проходит комплекс испытаний для подтверждения технических характеристик, надежности и соответствия установленным требованиям."],
  ["Сервисное сопровождение", "Предприятие обеспечивает техническое сопровождение поставляемого оборудования, выполнение шеф-монтажных работ, обучение персонала заказчика и сервисное обслуживание. Завод также развивает системы цифрового мониторинга состояния трансформаторного оборудования."],
  ["География поставок и реализованные проекты", "Оборудование Asia Trafo поставляется на внутренний и зарубежные рынки и применяется при реализации проектов в сфере электроэнергетики, промышленности, нефтегазового сектора и возобновляемой энергетики."],
];

const products = [
  ["Силовые масляные трансформаторы", "Предназначены для преобразования напряжения и передачи электрической энергии.", "110, 220 и 500 кВ · до 500 МВА"],
  ["Автотрансформаторы", "Предназначены для связи электрических сетей различных классов напряжения и передачи больших объемов электрической энергии."],
  ["Шунтирующие реакторы", "Предназначены для компенсации реактивной мощности, регулирования напряжения и обеспечения устойчивой работы высоковольтных электрических сетей."],
  ["Комплектные распределительные устройства с элегазовой изоляцией (КРУЭ)", "Предназначены для коммутации, распределения электрической энергии и защиты оборудования высоковольтных подстанций."],
  ["Комплектующие для открытых распределительных устройств (ОРУ)", "Высоковольтное оборудование и комплектующие для строительства и модернизации электрических подстанций."],
];

const email = "asia.trafo@alageum.com";
const website = "https://asiatrafo.kz/kz/index.html";
const address = "Республика Казахстан, г. Шымкент, Каратауский район, жилой массив Тассай, здание 1196.";

const chapters = [
  ['#factory-profile', 'О предприятии'],
  ['#factory-capacity', 'Производственные возможности'],
  ['#factory-process', 'Технологии'],
  ['#factory-products', 'Продукция'],
  ['#factory-contact', 'Контакты'],
];

export default function AsiaTrafoProfile({ contact }) {
  const [power, powerLabel] = facts[2];

  return (
    <Story name="factory factory-asia-trafo factory-enterprise-profile">
      <Hero label="Asia Trafo" title="Asia Trafo" kicker={null} lead={asiaTrafoLead}
        photo={getManufacturerPhoto('asia-trafo')} parent={{ href: '/manufacturers', label: 'Предприятия' }}>
        <p className="factory-location">Казахстан, г. Шымкент</p>
        <dl className="factory-headline-fact">
          <div><dt>{powerLabel}</dt><dd>{power}</dd></div>
        </dl>
      </Hero>
      <ChapterNav items={chapters} />

      <Section id="factory-profile" title="Производство высоковольтного электротехнического оборудования">
        <div className="story-copy enterprise-profile-intro">
          {overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </Section>

      <Section id="factory-capacity" title="Производственные возможности" tone="paper">
        <dl className="factory-specs">
          {facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </Section>

      <Section id="factory-process" title="Технологии и инженерные компетенции">
        <div className="story-process">
          {technologies.map(([title, detail], index) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
              {index === technologies.length - 1 && (
                <Jump href="/documents/asia-trafo-references-2019-2023.pdf">Референс-лист Asia Trafo (PDF)</Jump>
              )}
            </article>
          ))}
        </div>
        <PhotoEssay photos={factoryPhotoEssays['asia-trafo']} />
      </Section>

      <Section id="factory-products" title="Продукция" tone="paper">
        <ul className="enterprise-profile-products">
          {products.map(([title, detail, spec]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
              {spec && <p className="enterprise-profile-product-spec">{spec}</p>}
            </li>
          ))}
        </ul>
        <Jump href="/catalog?q=Asia%20Trafo">Оборудование предприятия в каталоге</Jump>
      </Section>

      <Section id="factory-contact" title="Контактная информация">
        <div className="story-columns factory-contact">
          <div>
            <p><strong>ТОО «Asia Trafo»</strong></p>
            <address>{address}</address>
            <div className="factory-contact-links">
              <Jump href={`mailto:${email}`}>{email}</Jump>
              {contact?.tel && <Jump href={`tel:${contact.tel}`}>{contact.phone}{contact.extension ? ` · ${contact.extension}` : ''}</Jump>}
              {contact?.mapHref && <Jump href={contact.mapHref}>Открыть в 2ГИС</Jump>}
              <Jump href={website}>Сайт Asia Trafo</Jump>
            </div>
          </div>
          <div>
            <Jump href="/inquiry?solution=Asia%20Trafo">Подготовить запрос</Jump>
          </div>
        </div>
      </Section>
    </Story>
  );
}
