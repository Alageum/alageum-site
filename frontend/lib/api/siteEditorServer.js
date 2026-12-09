import 'server-only';
import { cache } from 'react';

const sections = new Set(['locations', 'documents', 'history', 'activities', 'awards', 'catalog-groups']);
export const loadSiteSection = cache(async (section, locale = 'ru') => {
  if (!sections.has(section) || process.env.ALAGEUM_PUBLIC_ONLY === '1' || !process.env.API_INTERNAL_BASE_URL) return null;
  try {
    const base = new URL(process.env.API_INTERNAL_BASE_URL);
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash || !/^\/api\/v1\/?$/.test(base.pathname)) return null;
    const url = new URL(`/api/v1/site-editor/${section}`, base);
    url.searchParams.set('locale', locale);
    const response = await fetch(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(3000) });
    if (!response.ok) return null;
    const result = await response.json();
    return Array.isArray(result.data) && result.data.length <= 500 ? result.data : null;
  } catch {
    return null;
  }
});
