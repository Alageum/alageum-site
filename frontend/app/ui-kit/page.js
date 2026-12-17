import { notFound } from 'next/navigation';
import Showcase from '@/ui-kit/Showcase';
import { cityPoint, enterpriseContacts } from '@/lib/public/company';
import { manufacturerById, offices } from '@/lib/public/content';
import { mapRegions } from '@/lib/public/enterprise-map-regions';
import { mapCities } from '@/lib/public/enterprise-map-locations';
import { groupSectionMenuLinks, siteNavigation } from '@/lib/public/site-navigation';
import { catalogEquipmentGroups, catalogDirectionById, catalogDirectionHref } from '@/lib/public/catalog-directions';
import { catalogMenuContents } from '@/lib/public/catalog-menu-contents';
import { industries } from '@/lib/public/industries';
import { getCorporatePhoto, getManufacturerPhoto, getProjectPhoto } from '@/lib/public/photography';

export const metadata = { title: 'UI Kit Alageum', robots: { index: false, follow: false } };

export default function UIKitPage() {
  const isKitPreview = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'codex/alageum-ui-kit';
  if (process.env.NODE_ENV === 'production' && process.env.ALAGEUM_UI_KIT !== '1' && !isKitPreview) notFound();
  const regions = mapRegions.map(({ name, path }) => ({ name, path }));
  const markers = ['astana', 'almaty', 'kentau'].map(id => ({ id, ...cityPoint(mapCities.find(city => city.id === id)) }));
  const branches = [
    { ...offices.find(office => office.id === 'sales-0'), id: 'astana', kind: 'Офис продаж', name: 'Alageum Sales', region: 'Akmola Region' },
    { ...offices.find(office => office.id === 'sales-1'), id: 'almaty', kind: 'Офис продаж', name: 'Alageum Sales', region: 'Almaty Region' },
    { ...enterpriseContacts.ktz, id: 'kentau', kind: 'Производственная площадка', name: manufacturerById('ktz').title, region: 'Turkistan Region', href: '/manufacturers/ktz' },
  ];
  const getPhoto = { corporate: getCorporatePhoto, manufacturers: getManufacturerPhoto, projects: getProjectPhoto };
  const industrySamples = industries.map(({ title, description, equipment, href, photoGroup, photoId }) => ({
    title, description, href, equipment, image: getPhoto[photoGroup](photoId)?.path,
  }));
  const navigation = siteNavigation.map(section => section.href === '/catalog/directions' ? {
    ...section,
    groups: catalogEquipmentGroups.map(({ id, label, items }) => ({
      id,
      label,
      items: items.map(item => {
        const direction = catalogDirectionById(item.id);
        return {
          label: item.label ?? direction.title,
          href: catalogDirectionHref(item.id),
          products: catalogMenuContents[item.id] ?? direction.subtypes.map(name => [name]),
        };
      }),
    })),
  } : {
    ...section,
    groups: groupSectionMenuLinks(section).filter(group => group.links.length).map(({ label, links }) => ({
      id: links[0][1],
      label,
      items: links.map(([label, href, detail]) => ({ label, href, detail })),
    })),
  });
  return <Showcase regions={regions} markers={markers} branches={branches} enterprise={manufacturerById('asia-trafo')}
    navigation={navigation} industrySamples={industrySamples} />;
}
