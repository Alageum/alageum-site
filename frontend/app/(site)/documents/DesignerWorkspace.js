'use client';

import { useState } from 'react';
import E from '@/components/locale/LocaleElement';
import Link from '@/components/locale/LocaleLink';
import CorporateArrow from '@/components/public/CorporateArrow';
import HomeContactForm from '@/components/public/HomeContactForm';
import { catalogDirectionById, catalogDirectionHref } from '@/lib/public/catalog-directions';
import { useEditorialCatalogGroups } from '@/components/catalog/EditorialCatalogGroups';
import styles from './designers.module.css';

export default function DesignerWorkspace({ children }) {
  const groups = useEditorialCatalogGroups().map(({ id, label, items }) => ({ id, title: label, items }));
  const priorityGroup = groups.find(group => group.id === 'high-voltage');
  const orderedGroups = priorityGroup ? [priorityGroup, ...groups.filter(group => group !== priorityGroup)] : groups;
  const equipmentOptions = [...groups, { id: 'other', title: 'Другое оборудование' }].map(({ id, title }) => ({ id, title }));
  const [activeId, setActiveId] = useState('high-voltage');
  const [selectedEquipment, setSelectedEquipment] = useState('');
  const active = groups.find(group => group.id === activeId) || orderedGroups[0];

  return <>
    <section id="technical-catalogs" className={styles.section} aria-labelledby="designer-equipment">
      <div className={styles.sectionHeading}>
        <E as="h2" id="designer-equipment">Оборудование и документация</E>
        <Link className="site-text-link" href="/catalog">Весь каталог <CorporateArrow /></Link>
      </div>
      {active && <div className={styles.equipment}>
        <E as="div" className={styles.equipmentNav} role="group" aria-label="Направления оборудования">
          {orderedGroups.map(({ id, title }) => (
            <E as="button" type="button" key={id} aria-pressed={id === active.id} aria-controls="designer-equipment-panel" onClick={() => setActiveId(id)}>
              <E>{title}</E><CorporateArrow />
            </E>
          ))}
        </E>
        <div id="designer-equipment-panel" className={styles.equipmentPanel}>
          <E as="h3">{active.title}</E>
          <E as="p">Выберите подраздел для просмотра серий или запросите чертёж, опросный лист, сертификат или протокол испытаний для нужного исполнения.</E>
          <ul className={styles.directionList}>
            {active.items.map(({ id, label }) => (
              <li key={id}><Link href={catalogDirectionHref(id)}>{label ?? catalogDirectionById(id).title}<CorporateArrow /></Link></li>
            ))}
          </ul>
          <div className={styles.actions}>
            <Link className="site-button site-button-primary" href="#documentation-request" onClick={() => setSelectedEquipment(active.id)}>
              Запросить документацию <CorporateArrow />
            </Link>
          </div>
        </div>
      </div>}
    </section>
    {children}
    <div className={styles.request}>
      <HomeContactForm equipment={equipmentOptions} selectedEquipment={selectedEquipment} onEquipmentChange={setSelectedEquipment} />
    </div>
  </>;
}
