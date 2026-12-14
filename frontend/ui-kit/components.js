import Image from 'next/image';
import { useId } from 'react';
import styles from './ui.module.css';

export function AlageumUI({ children, className = '' }) {
  return <div className={`${styles.scope} ${className}`}>{children}</div>;
}

export function BrandLogo({ compact = false }) {
  return <Image className={styles.logo} src={compact ? '/brand/logo-emblem-red.svg' : '/brand/logo-header-red.svg'}
    alt="Alageum Electric" width={compact ? 42 : 168} height={42} unoptimized />;
}

export function Button({ children, tone = 'primary', href, className = '', ...props }) {
  const classes = `${styles.button} ${styles[tone]} ${className}`;
  return href
    ? <a className={classes} href={href} {...props}>{children}</a>
    : <button type="button" className={classes} {...props}>{children}</button>;
}

export function Chip({ children, selected, onClick, ...props }) {
  return onClick
    ? <button type="button" className={styles.chip} aria-pressed={selected} onClick={onClick} {...props}>{children}</button>
    : <span className={styles.chip} {...props}>{children}</span>;
}

export function Field({ label, hint, error, kind = 'input', options, ...props }) {
  const id = useId();
  const control = { id, 'aria-describedby': hint || error ? `${id}-message` : undefined, 'aria-invalid': error ? true : undefined, ...props };
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {kind === 'textarea' ? <textarea {...control} /> : kind === 'select' ? (
        <select {...control}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
      ) : <input {...control} />}
      {(error || hint) && <small id={`${id}-message`} className={error ? styles.fieldError : undefined}>{error || hint}</small>}
    </div>
  );
}

export function Photo({ src, alt, sizes = '(max-width: 700px) 100vw, 50vw' }) {
  return <Image className={styles.photo} src={src} alt={alt} fill sizes={sizes} />;
}

export function Metric({ value, label }) {
  return <div className={styles.metric}><dt>{label}</dt><dd>{value}</dd></div>;
}

export function MediaCard({ title, description, meta, image, alt, href, action, onAction }) {
  return (
    <article className={styles.mediaCard}>
      {image && <div className={styles.cardVisual}><Photo src={image} alt={alt || ''} sizes="(max-width: 700px) 100vw, 33vw" /></div>}
      <div className={styles.cardBody}>
        {meta && <p className={styles.meta}>{meta}</p>}
        <h3>{href ? <a href={href} className={styles.cardLink}>{title}</a> : title}</h3>
        {description && <p className={styles.description}>{description}</p>}
        {action && <Button tone="secondary" onClick={onAction}>{action}</Button>}
      </div>
    </article>
  );
}

export function Notice({ children, tone = 'info' }) {
  return <div className={styles.notice} data-tone={tone}>{children}</div>;
}

export function DocumentLink({ title, description, href, format = 'PDF' }) {
  return (
    <a className={styles.documentLink} href={href} target="_blank" rel="noreferrer">
      <span><strong>{title}</strong>{description && <small>{description}</small>}</span>
      <span className={styles.meta}>{format}</span>
    </a>
  );
}

export function Timeline({ entries }) {
  return (
    <ol className={styles.timeline}>
      {entries.map(({ year, title, description }) => <li key={year}>
        <details><summary><strong>{year}</strong><span>{title}</span></summary><p>{description}</p></details>
      </li>)}
    </ol>
  );
}
