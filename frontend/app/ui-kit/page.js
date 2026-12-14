import { notFound } from 'next/navigation';
import Showcase from '@/ui-kit/Showcase';
import { cityPoint } from '@/lib/public/company';
import { mapRegions } from '@/lib/public/enterprise-map-regions';
import { mapCities } from '@/lib/public/enterprise-map-locations';

export const metadata = { title: 'UI Kit Alageum', robots: { index: false, follow: false } };

export default function UIKitPage() {
  if (process.env.NODE_ENV === 'production' && process.env.ALAGEUM_UI_KIT !== '1') notFound();
  const regions = mapRegions.map(({ name, path }) => ({ name, path }));
  const markers = ['astana', 'almaty', 'kentau'].map(id => ({ id, ...cityPoint(mapCities.find(city => city.id === id)) }));
  return <Showcase regions={regions} markers={markers} />;
}
