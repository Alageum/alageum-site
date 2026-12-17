'use client';

import Link from 'next/link';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { BrandLogo, Chip, Disclosure, TextLink } from './components';
import styles from './showcase.module.css';

const languages = [['RU', 'Русский'], ['KZ', 'Қазақша'], ['EN', 'English'], ['CN', '中文'], ['UZ', 'Oʻzbekcha']];

function HeaderIcon({ name }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'phone' && <path d="M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2-2-5Z" />}
    {name === 'account' && <><circle cx="12" cy="8" r="3.5" /><path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" /></>}
    {name === 'menu' && <path d="M4 7h16M4 12h16M4 17h16" />}
    {name === 'close' && <path d="m6 6 12 12M18 6 6 18" />}
  </svg>;
}

function MenuItems({ items, onNavigate }) {
  return <ul className={styles.headerSubLinks}>
    {items.map(({ label, href, detail, products }) => <li key={href}>
      <div className={styles.catalogItem}>
        <Link data-press="" href={href} prefetch={false} onClick={onNavigate}>
          <span>{label}{detail && <small className={styles.headerItemDetail}>{detail}</small>}</span>
          <span aria-hidden="true">↗</span>
        </Link>
        {products?.length > 0 && <Disclosure label={`Оборудование: ${label}`} className={styles.catalogProducts}>
          <ul className={styles.menuChildren}>
            {products.map(([name, productId]) => <li key={name}>
              {productId
                ? <Link data-press="" href={`/catalog/${encodeURIComponent(productId)}`} prefetch={false} onClick={onNavigate}>{name}</Link>
                : <span>{name}</span>}
            </li>)}
          </ul>
        </Disclosure>}
      </div>
    </li>)}
  </ul>;
}

function MenuContent({ section, onNavigate }) {
  const { groups, title } = section;
  const [selected, setSelected] = useState(0);
  const id = useId();
  const itemsPane = useRef(null);
  const current = groups[selected];

  return <>
    <h4>{title}</h4>
    <div className={styles.headerMenuLayout}>
      <div className={styles.headerMenuGroups} role="tablist" aria-label={title} aria-orientation="vertical">
        {groups.map((group, index) =>
          <button data-press="" type="button" key={group.id} id={`${id}-tab-${index}`} role="tab"
            aria-selected={index === selected} aria-controls={`${id}-items`} tabIndex={index === selected ? 0 : -1}
            onPointerEnter={event => {
              const focused = document.activeElement;
              if (event.pointerType === 'mouse' && !(itemsPane.current?.contains(focused) && focused.matches(':focus-visible'))) {
                setSelected(index);
              }
            }}
            onFocus={() => setSelected(index)}
            onClick={() => setSelected(index)}
            onKeyDown={event => {
              const targets = { ArrowDown: (index + 1) % groups.length, ArrowUp: (index - 1 + groups.length) % groups.length, Home: 0, End: groups.length - 1 };
              const next = targets[event.key];
              if (!Number.isInteger(next)) return;
              event.preventDefault();
              event.currentTarget.parentElement.children[next].focus();
            }}>
            <span>{group.label}</span><span aria-hidden="true">›</span>
          </button>)}
      </div>
      <div key={current.id} ref={itemsPane} className={styles.headerMenuItems} id={`${id}-items`} role="tabpanel" aria-labelledby={`${id}-tab-${selected}`}>
        <MenuItems items={current.items} onNavigate={onNavigate} />
      </div>
    </div>
    {section.href === '/catalog/directions' && <div className={styles.headerResources}>
      <TextLink href="/documents/substations-local-edition.pdf" target="_blank" rel="noreferrer">Каталог подстанций, PDF</TextLink>
    </div>}
  </>;
}

export default function HeaderPreview({ sections }) {
  const id = useId();
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [language, setLanguage] = useState(languages[0]);
  const header = useRef(null);
  const frame = useRef(null);
  const desktopMenu = useRef(null);
  const trigger = useRef(null);
  const mobileToggle = useRef(null);
  const languageToggle = useRef(null);
  const section = sections.find(item => item.href === active);

  function closeMenus() {
    setActive(null);
    setMobileOpen(false);
    setLanguageOpen(false);
  }

  useLayoutEffect(() => {
    const button = trigger.current;
    const container = frame.current;
    const menu = desktopMenu.current;
    if (!active || mobileOpen || !button || !container || !menu) return;

    function alignMenu() {
      const anchor = button.getBoundingClientRect();
      if (!anchor.width) return;
      const center = anchor.left + anchor.width / 2;
      menu.style.setProperty('--menu-anchor', `${center - container.getBoundingClientRect().left}px`);
      menu.style.setProperty('--menu-space-before', `${center}px`);
      menu.style.setProperty('--menu-space-after', `${document.documentElement.clientWidth - center}px`);
    }

    alignMenu();
    const resize = new ResizeObserver(alignMenu);
    resize.observe(container);
    resize.observe(button);
    window.addEventListener('resize', alignMenu);
    return () => {
      resize.disconnect();
      window.removeEventListener('resize', alignMenu);
    };
  }, [active, mobileOpen, compact]);

  useEffect(() => {
    if (!active && !mobileOpen && !languageOpen) return;
    function closeOutside(event) {
      if (!header.current?.contains(event.target)) closeMenus();
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [active, mobileOpen, languageOpen]);

  return (
    <div ref={header} className={styles.headerPreview} onKeyDown={event => {
      if (event.key === 'Escape' && (active || mobileOpen || languageOpen)) {
        event.preventDefault();
        const restore = languageOpen ? languageToggle.current : mobileOpen ? mobileToggle.current : trigger.current;
        closeMenus();
        restore?.focus();
      }
    }}>
      <div className={styles.cluster} aria-label="Вариант шапки" role="group">
        <Chip selected={!compact} onClick={() => { closeMenus(); setCompact(false); }}>Полная шапка</Chip>
        <Chip selected={compact} onClick={() => { closeMenus(); setCompact(true); }}>Компактная шапка</Chip>
      </div>
      <div ref={frame} className={styles.headerFrame} onPointerLeave={event => {
        if (event.pointerType === 'mouse' && !desktopMenu.current?.contains(document.activeElement) && !mobileOpen) setActive(null);
      }} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenus();
      }}>
        <div className={styles.headerSample} data-compact={compact}>
          <Link href="/" prefetch={false} className={styles.headerIdentity} aria-label="Alageum Electric — главная"><BrandLogo compact={compact} /></Link>
          <nav className={styles.headerMenu} aria-label="Основная навигация в образце">
            {sections.map(item => <Link data-press="" key={item.href} href={item.href === '/catalog/directions' ? '/catalog' : item.href} prefetch={false}
              aria-expanded={item.links.length ? item.href === active : undefined}
              aria-controls={item.links.length ? `${id}-desktop` : undefined}
              onPointerEnter={event => {
                if (event.pointerType !== 'mouse' || desktopMenu.current?.contains(document.activeElement)) return;
                trigger.current = event.currentTarget;
                setLanguageOpen(false);
                setMobileOpen(false);
                setActive(item.links.length ? item.href : null);
              }}
              onKeyDown={event => {
                if (event.key !== 'ArrowDown' || !item.links.length) return;
                event.preventDefault();
                trigger.current = event.currentTarget;
                setLanguageOpen(false);
                setMobileOpen(false);
                setActive(item.href);
                requestAnimationFrame(() => {
                  const menu = desktopMenu.current;
                  (menu?.querySelector('[role="tab"][tabindex="0"]') ?? menu?.querySelector('a'))?.focus();
                });
              }}>{item.label}</Link>)}
          </nav>
          <div className={styles.headerUtilities}>
            <a data-press="" href="#controls" aria-label="Обратная связь" title="Обратная связь" onClick={closeMenus}><HeaderIcon name="phone" /></a>
            <button data-press="" ref={languageToggle} type="button" aria-label={`Язык: ${language[1]}`} title="Выбрать язык" aria-expanded={languageOpen} aria-controls={`${id}-languages`}
              onClick={() => { setActive(null); setMobileOpen(false); setLanguageOpen(!languageOpen); }}>{language[0]}</button>
            <Link data-press="" href="/account" prefetch={false} aria-label="Личный кабинет" title="Личный кабинет"><HeaderIcon name="account" /></Link>
            <button data-press="" ref={mobileToggle} type="button" className={styles.headerMobileToggle} aria-label={mobileOpen ? 'Закрыть навигацию' : 'Открыть навигацию'} aria-expanded={mobileOpen} aria-controls={`${id}-mobile`}
              onClick={() => { setActive(null); setLanguageOpen(false); setMobileOpen(!mobileOpen); }}><HeaderIcon name={mobileOpen ? 'close' : 'menu'} /></button>
          </div>
        </div>

        <div className={styles.headerDropdown} id={`${id}-desktop`} ref={desktopMenu} hidden={!section || mobileOpen} aria-label={section?.title}>
          {section && !mobileOpen && <MenuContent key={section.href} section={section} onNavigate={closeMenus} />}
        </div>

        <nav className={styles.headerMobileMenu} id={`${id}-mobile`} aria-label="Мобильная навигация в образце" hidden={!mobileOpen}>
          {sections.map(item => <div key={item.href}>
            <div className={styles.headerMobileRow}>
              <Link data-press="" href={item.href === '/catalog/directions' ? '/catalog' : item.href} prefetch={false}>{item.label}</Link>
              {item.links.length > 0 && <button data-press="" type="button" aria-label={`Подразделы: ${item.label}`} aria-expanded={item.href === active}
                onClick={() => setActive(item.href === active ? null : item.href)}>{item.href === active ? '−' : '+'}</button>}
            </div>
            {item.href === active && <MenuContent section={item} onNavigate={closeMenus} />}
          </div>)}
        </nav>

        <ul className={styles.headerLanguages} id={`${id}-languages`} hidden={!languageOpen} aria-label="Языки">
          {languages.map(item => <li key={item[0]}><button data-press="" type="button" aria-pressed={item[0] === language[0]}
            onClick={() => { setLanguage(item); setLanguageOpen(false); languageToggle.current.focus(); }}><span>{item[0]}</span>{item[1]}</button></li>)}
        </ul>
      </div>
    </div>
  );
}
