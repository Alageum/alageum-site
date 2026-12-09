import LocaleElement from "@/components/locale/LocaleElement";import CorporateArrow from '@/components/public/CorporateArrow';
import CorporatePage from '@/components/public/CorporatePage';
import Link from "@/components/locale/LocaleLink";
import PageIntro from '@/components/public/PageIntro';
import CompanyAnchorRestore from '@/components/public/company/CompanyAnchorRestore';
import OfficeDirectory from '@/components/public/OfficeDirectory';
import { editorialSalesContact } from '@/lib/public/sales-contact';
import { editorialOffices } from '@/lib/public/site-editor-content';
import { loadSiteSection } from '@/lib/api/siteEditorServer';
import '../../company-pages.css';
import styles from './contacts.module.css';
import ContactChannel from './ContactChannel';
export const metadata = { title: 'Контакты Alageum Electric', description: 'Телефоны, адреса и электронная почта отдела продаж и региональных офисов Alageum Electric.' };
export default async function ContactsPage({ params }) {
  const records = await loadSiteSection('locations', (await params)?.locale);
  const offices = editorialOffices(records);
  const sales = editorialSalesContact(records);
  return <CorporatePage className={styles.page}><PageIntro label="Контакты" eyebrow={null} title={<>Контакты{" "}<LocaleElement as="span" className="corp-heading-muted">Офисы и отделы продаж</LocaleElement></>} description="Позвоните в единый отдел продаж или найдите контакты в своём городе." />
    <LocaleElement as="section" className="corp-contact-hero" aria-labelledby="contact-sales-title"><LocaleElement as="article" className="corp-contact-main"><LocaleElement as="p" className="site-eyebrow">01 / ЕДИНЫЙ ОТДЕЛ ПРОДАЖ</LocaleElement><LocaleElement as="h2" id="contact-sales-title">Отдел продаж</LocaleElement><ContactChannel kind="phone" href={`tel:${sales.tel}`} value={sales.phone}/><ContactChannel kind="email" href={`mailto:${sales.email}`} value={sales.email}/></LocaleElement><LocaleElement as="aside" className="corp-contact-prepare"><LocaleElement as="span" className="site-eyebrow">ЗАПРОС ОБОРУДОВАНИЯ</LocaleElement><LocaleElement as="h3">Что указать в письме</LocaleElement><LocaleElement as="ol"><LocaleElement as="li"><LocaleElement as="span">01</LocaleElement>Задача и тип оборудования</LocaleElement><LocaleElement as="li"><LocaleElement as="span">02</LocaleElement>Параметры и количество</LocaleElement><LocaleElement as="li"><LocaleElement as="span">03</LocaleElement>Место и желаемый срок поставки</LocaleElement></LocaleElement></LocaleElement></LocaleElement>
    <LocaleElement as="div" className="corp-contact-shortcuts"><LocaleElement as="a" href="#offices"><LocaleElement as="span">Отделы продаж по городам</LocaleElement><b aria-hidden="true">↓</b></LocaleElement><Link href="/manufacturers"><LocaleElement as="span">Связаться с предприятием</LocaleElement><CorporateArrow /></Link><LocaleElement as="a" href="mailto:pr@alageum.com"><LocaleElement as="span">Для СМИ: pr@alageum.com</LocaleElement><CorporateArrow /></LocaleElement></LocaleElement>
    <div id="regional-contacts"><OfficeDirectory offices={offices} /></div>
    <LocaleElement as="section" id="other-contacts" className="corp-contact-faq"><LocaleElement as="div"><LocaleElement as="p" className="site-eyebrow">ВОПРОСЫ И ОТВЕТЫ</LocaleElement><LocaleElement as="h2">Визит и документы</LocaleElement></LocaleElement><LocaleElement as="div" className="public-faq"><LocaleElement as="details"><LocaleElement as="summary">Можно ли приехать на предприятие?</LocaleElement><LocaleElement as="p">Сначала уточните адрес, часы приёма и порядок посещения по контактам выбранного предприятия. Отдел продаж и производственная площадка могут находиться по разным адресам.</LocaleElement></LocaleElement><LocaleElement as="details"><LocaleElement as="summary">Куда направить реквизиты и документы?</LocaleElement><LocaleElement as="p">Уточните у менеджера, кому и на какой адрес отправить документы.</LocaleElement></LocaleElement></LocaleElement></LocaleElement>


    <div className={styles.enquiries}><LocaleElement as="section" id="investment" className="corp-contact-faq"><LocaleElement as="div"><LocaleElement as="p" className="site-eyebrow">СОТРУДНИЧЕСТВО</LocaleElement><LocaleElement as="h2">Инвесторам и партнёрам</LocaleElement></LocaleElement><LocaleElement as="div"><LocaleElement as="p">Для запроса отчётности напишите название вашей компании, нужный период и цель запроса.</LocaleElement><LocaleElement as="p" className="corp-small-note">Аудированная отчётность не опубликована.</LocaleElement><Link className="site-text-link" href={`mailto:${sales.email}?subject=Инвестиционный%20запрос`}>{sales.email} <CorporateArrow /></Link></LocaleElement></LocaleElement>
    <LocaleElement as="section" id="assets" className="corp-contact-faq"><LocaleElement as="div"><LocaleElement as="p" className="site-eyebrow">НЕПРОФИЛЬНЫЕ АКТИВЫ</LocaleElement><LocaleElement as="h2">Продажа недвижимости: архив объявлений</LocaleElement></LocaleElement><LocaleElement as="div"><LocaleElement as="p">Укажите, о каком объекте идёт речь, что вы хотите уточнить и как с вами связаться.</LocaleElement><Link className="site-text-link" href="/materials/ru-kompaniya-prodazha">Архивное объявление: БЦ на проспекте Гагарина <CorporateArrow /></Link><Link className="site-text-link" href={`mailto:${sales.email}?subject=Непрофильные%20активы`}>{sales.email} <CorporateArrow /></Link><LocaleElement as="p" className="corp-small-note">Объявление архивное. Доступность объекта и условия сделки уточняйте в компании.</LocaleElement></LocaleElement></LocaleElement>
    </div>
    <LocaleElement as="p" className="corp-small-note corp-end-note">Перед визитом уточните адрес и часы приёма.</LocaleElement>
    <CompanyAnchorRestore ids={['assets','investment','regional-contacts','other-contacts']}/>
  </CorporatePage>;
}
