import { unstable_rethrow } from 'next/navigation';
import LocaleElement from '@/components/locale/LocaleElement';
import { loadNews, newsSource } from '@/lib/api/newsServer';
import { homeArchiveNews } from '@/lib/public/home-news';
import NewsCards from './NewsCards';
export default async function NewsFeed({ locale = 'ru', limit = 3 }) {
  if (newsSource() === 'static') return <NewsCards items={homeArchiveNews(limit)} />;
  let result;
  try { result = await loadNews(locale, 1, limit); }
  catch (error) { unstable_rethrow(error); }

  if (result?.data.length) return <NewsCards items={result.data} />;

  return <LocaleElement as="p" className="eco-notice" role="status">
    {result ? 'Публикаций пока нет.' : 'Не удалось загрузить свежие новости. Попробуйте обновить страницу позже.'}
  </LocaleElement>;
}
