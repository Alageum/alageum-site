'use client';

function playWave(event, point) {
  const control = event.target.closest?.('[data-press]');
  if (!control || !event.currentTarget.contains(control) || control.matches(':disabled, [aria-disabled=true]')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const rect = control.getBoundingClientRect();
  const x = point ? point.clientX - rect.left : rect.width / 2;
  const y = point ? point.clientY - rect.top : rect.height / 2;
  const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));

  control.style.setProperty('--ae-wave-x', `${x}px`);
  control.style.setProperty('--ae-wave-y', `${y}px`);
  control.style.setProperty('--ae-wave-radius', `${radius}px`);
  delete control.dataset.wave;
  void control.offsetWidth;
  control.dataset.wave = '';
}

export default function PressSurface({ className, children }) {
  return <div className={className}
    onPointerDownCapture={event => { if (event.isPrimary && event.button === 0) playWave(event, event); }}
    onKeyDownCapture={event => {
      if (!event.repeat && (event.key === 'Enter' || (event.key === ' ' && !event.target.closest?.('a')))) playWave(event);
    }}
    onAnimationEnd={event => { if (event.target.matches?.('[data-wave]')) delete event.target.dataset.wave; }}>
    {children}
  </div>;
}
