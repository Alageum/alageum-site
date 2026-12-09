import { ChapterNav, Hero, Jump, Section, Story } from '@/components/public/story/Story';
import { PhotoEssay } from '@/components/public/story/Visuals';
import { factoryPhotoEssays } from '@/lib/public/engineering-photography';
import { getManufacturerPhoto } from '@/lib/public/photography';
import './enterprise-profile.css';

const chapters = [
  ['#factory-profile', 'О предприятии'],
  ['#factory-capacity', 'Производственные возможности'],
  ['#factory-process', 'Технологии'],
  ['#factory-products', 'Продукция'],
  ['#factory-contact', 'Контакты'],
];

const phoneHref = number => `tel:${number.replace(/[^+\d]/g, '')}`;

export default function EnterpriseProfile({ id, profile, existingContact, catalogQuery }) {
  const [headline, headlineLabel] = profile.headline;
  const { contact } = profile;
  const photos = factoryPhotoEssays[id];
  const existingPhone = existingContact?.tel && phoneHref(existingContact.tel);
  const showExistingPhone = existingPhone && !contact.phones.some(([, number]) => phoneHref(number) === existingPhone);

  return (
    <Story name={`factory factory-${id} factory-enterprise-profile`}>
      <Hero label={profile.title} title={profile.title} lead={profile.lead} kicker={null}
        parent={{ href: '/manufacturers', label: 'Предприятия' }} photo={getManufacturerPhoto(id)}>
        <p className="factory-location">{profile.location}</p>
        <dl className="factory-headline-fact"><div><dt>{headlineLabel}</dt><dd>{headline}</dd></div></dl>
      </Hero>
      <ChapterNav items={chapters} />

      <Section id="factory-profile" title={profile.overviewTitle}>
        <div className="story-copy enterprise-profile-intro">
          {profile.overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </Section>

      <Section id="factory-capacity" title="Производственные возможности" tone="paper">
        <dl className="factory-specs">
          {profile.facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </Section>

      <Section id="factory-process" title="Технологии и инженерные компетенции">
        <div className="story-process">
          {profile.technologies.map(([title, paragraphs]) => (
            <article key={title}>
              <h3>{title}</h3>
              {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </article>
          ))}
        </div>
        {photos && <PhotoEssay photos={photos} />}
      </Section>

      <Section id="factory-products" title="Продукция" tone="paper">
        <ul className="enterprise-profile-products">
          {profile.products.map(([title, ...paragraphs]) => (
            <li key={title}>
              <h3>{title}</h3>
              {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </li>
          ))}
        </ul>
        {catalogQuery && <Jump href={`/catalog?q=${encodeURIComponent(catalogQuery)}`}>Оборудование предприятия в каталоге</Jump>}
      </Section>

      <Section id="factory-contact" title="Контактная информация">
        <div className="story-columns factory-contact">
          <div>
            <p><strong>{contact.legal}</strong></p>
            <address>{contact.address}</address>
            <div className="factory-contact-links">
              {contact.phones.map(([label, phone]) => (
                <Jump key={label} href={phoneHref(phone)}>{label} {phone}</Jump>
              ))}
              {showExistingPhone && <Jump href={existingPhone}>{existingContact.phone}</Jump>}
              <Jump href={`mailto:${contact.email}`}>{contact.email}</Jump>
              {existingContact?.email && existingContact.email !== contact.email && (
                <Jump href={`mailto:${existingContact.email}`}>{existingContact.email}</Jump>
              )}
              {existingContact?.mapHref && <Jump href={existingContact.mapHref}>Открыть в 2ГИС</Jump>}
              {contact.website && <Jump href={contact.website}>Сайт предприятия</Jump>}
            </div>
          </div>
          <div>
            <Jump href={`/inquiry?solution=${encodeURIComponent(profile.title)}`}>Подготовить запрос</Jump>
            <Jump href="/contacts">Контакты группы</Jump>
          </div>
        </div>
      </Section>
    </Story>
  );
}
