'use client';

import { useId, useState } from 'react';
import { groupSectionMenuLinks } from '@/lib/public/site-navigation';
import E from '@/components/locale/LocaleElement';
import SiteMenuLinks from './SiteMenuLinks';
import CatalogMenuTree from './CatalogMenuTree';
import styles from './SiteMenuLinks.module.css';

function SectionMenuPanel({ section, onNavigate }) {
  const groups = groupSectionMenuLinks(section).filter(group => group.links.length);
  const [selected, setSelected] = useState(0);
  const id = useId();
  const current = Math.min(selected, groups.length - 1);
  return <div className={styles.compactPanel}>
    <div className={styles.panelHeading}>
      <E as="strong">{section.title}</E>
    </div>
    <div className={styles.categoryLayout}>
      <div className={styles.categories} role="tablist" aria-orientation="vertical" aria-label={section.title}>
        {groups.map((group, index) => <button type="button" key={group.label} role="tab" id={`${id}-tab-${index}`} aria-selected={index === current} aria-controls={`${id}-content`} tabIndex={index === current ? 0 : -1}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(index); }}
          onClick={() => setSelected(index)} onFocus={() => setSelected(index)}
          onKeyDown={event => {
            const next = event.key === 'ArrowDown' ? (index + 1) % groups.length : event.key === 'ArrowUp' ? (index - 1 + groups.length) % groups.length : event.key === 'Home' ? 0 : event.key === 'End' ? groups.length - 1 : null;
            if (next === null) return;
            event.preventDefault();
            event.currentTarget.parentElement.children[next].focus();
          }}><E as="span">{group.label}</E><span aria-hidden="true">›</span></button>)}
      </div>
      <div key={current} className={styles.categoryContent} role="tabpanel" id={`${id}-content`} aria-labelledby={`${id}-tab-${current}`}>
        <SiteMenuLinks links={groups[current].links} onNavigate={onNavigate} />
      </div>
    </div>
  </div>;
}

export default function SiteMenuPanel({ section, onNavigate }) {
  if (section.href !== '/catalog/directions') return <SectionMenuPanel section={section} onNavigate={onNavigate} />;

  return <div className={`${styles.compactPanel} ${styles.catalogPanel}`}>
    <div className={styles.panelHeading}><E as="strong">{section.title}</E></div>
    <CatalogMenuTree onNavigate={onNavigate} />
  </div>;
}
