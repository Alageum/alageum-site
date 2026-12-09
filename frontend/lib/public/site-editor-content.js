import { directoryCities, enterpriseDirectoryGroups, enterpriseDirectoryItems } from './enterprise-directory.js';
import { mapRegions } from './enterprise-map-regions.js';
import { offices } from './content.js';
import { activityDirections } from './activity-directions.js';
import { catalogDirectionById, catalogEquipmentGroups } from './catalog-directions.js';

export const locationCategories = {
  Проектирование: 'engineering',
  'Производственные площадки': 'production',
  'Офисы продаж': 'sales',
  Электромонтаж: 'installation',
  Логистика: 'logistics',
};

export function displayedLocation(record) {
  const original = enterpriseDirectoryItems.find(item => item.id === record.slug);
  const category = locationCategories[record.category];
  const contact = {
    ...original?.contact,
    city: record.city, address: record.address, phone: record.phone,
    tel: record.phone?.replace(/[^+\d]/g, ''), email: record.email,
    mapHref: record.map_url,
  };
  return {
    ...original, id: record.slug, category, title: record.title, short: record.short_name || record.title,
    city: record.city, contact, description: record.description || '', kind: category === 'sales' ? 'office' : 'enterprise',
    listingSource: record.map_url,
    capabilities: original?.capabilities || [], href: record.link || (category === 'sales' ? record.map_url : `/manufacturers/${record.slug}`),
  };
}

export function editorialEnterpriseGroups(records) {
  if (records === null) return enterpriseDirectoryGroups;
  const items = records.map(displayedLocation);
  return enterpriseDirectoryGroups.map(group => ({ ...group, items: items.filter(item => item.category === group.id) }));
}

export function editorialDirectoryCities(records) {
  if (records === null) return directoryCities;
  const cities = new Map(directoryCities.map(city => [city.title, city]));
  for (const record of records) {
    if (!record.city || cities.has(record.city) || record.latitude == null || record.longitude == null) continue;
    const region = mapRegions.find(item => item.title === record.region);
    if (!region) continue;
    cities.set(record.city, {
      id: record.slug, title: record.city, labelSide: 'right',
      lat: Number(record.latitude), lon: Number(record.longitude), regionName: region.name,
    });
  }
  return [...cities.values()];
}

export function editorialOffices(records) {
  return records === null ? offices : records
    .filter(record => locationCategories[record.category] === 'sales')
    .map(record => ({ id: record.slug, ...displayedLocation(record).contact }));
}

export function editorialActivities(records) {
  return records === null ? activityDirections : records.map(record => ({
    ...activityDirections.find(item => item.id === record.slug),
    id: record.slug, title: record.title, description: record.description, link: record.link, photo: record.photo,
  }));
}

export function editorialCatalogGroups(records) {
  if (records === null) return catalogEquipmentGroups;
  return records.map(record => ({
    id: record.slug, label: record.title, description: record.description,
    items: record.subsections.map(item => ({ id: item.target.split('/').at(-1), label: item.title }))
      .filter(item => catalogDirectionById(item.id)),
  })).filter(group => group.items.length);
}
