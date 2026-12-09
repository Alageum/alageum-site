import { unstable_rethrow } from 'next/navigation';
import LocaleElement from '@/components/locale/LocaleElement';
import Link from '@/components/locale/LocaleLink';
import { Story, Hero, Section, Jump } from '@/components/public/story/Story';
import MaterialDirectory from '@/components/public/MaterialDirectory';
import NewsCards from '@/components/news/NewsCards';
import { loadNews, newsSource } from '@/lib/api/newsServer';
import './news.css';

export const metadata = { title: 'Новости и события Alageum' };

function pageHref(page, search) {
  const query = new URLSearchParams({ page });
  if (search) query.set('q', search);
  return `/news?${query}#news-feed`;
}

export default async function News({ params, searchParams }) {
  const locale = (await params)?.locale || 'ru';
  const live = newsSource() === 'api';
  const query = live ? await searchParams : undefined;
  const requested = query?.page;
  const page = typeof requested === 'string' && /^[1-9]\d*$/.test(requested) && Number(requested) <= 10000 ? Number(requested) : 1;
  const search = typeof query?.q === 'string' ? query.q.trim().slice(0, 120).replace(/[\u0000-\u001f\u007f]/gu, ' ').trim() : '';
  let result;
  if (live) {
    try {
      result = await loadNews(locale, page, 12, { search });
    } catch (error) {
      unstable_rethrow(error);
    }
  }

  return <Story name="news">
    <Hero label="Новости" kicker={null} variant="wide" title="Новости Alageum" lead="Новости предприятий, поставок и проектов Alageum Electric.">
      <Jump href="#news-feed">Поиск в архиве</Jump>
    </Hero>
    <Section id="news-feed" className="news-feed" tone="paper" title="Новости компании">
      {live ? <>
        <form className="material-directory-search" role="search" method="get" action="#news-feed">
          <LocaleElement as="input" type="search" name="q" maxLength={120} defaultValue={search} placeholder="Поиск по новостям" aria-label="Поиск по новостям" />
          <LocaleElement as="button" type="submit" className="site-button site-button-primary">Найти</LocaleElement>
        </form>
        {!result ? <LocaleElement as="p" className="eco-notice" role="status">Новости временно недоступны. Попробуйте обновить страницу позже.</LocaleElement>
          : result.data.length ? <NewsCards items={result.data} />
            : <LocaleElement as="p" className="eco-notice">{search ? 'По вашему запросу ничего не найдено.' : 'Публикаций пока нет.'}</LocaleElement>}
        {result && (page > 1 || page < result.pagination.page_count) && <LocaleElement as="nav" className="site-actions news-pagination" aria-label="Страницы новостей">
          {page > 1 && <Link className="site-text-link" href={pageHref(page - 1, search)}>Предыдущая страница</Link>}
          {page < result.pagination.page_count && <Link className="site-text-link" href={pageHref(page + 1, search)}>Следующая страница</Link>}
        </LocaleElement>}
      </> : <MaterialDirectory newsOnly />}
    </Section>
  </Story>;
}
