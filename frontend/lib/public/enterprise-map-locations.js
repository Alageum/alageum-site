import { manufacturers, offices } from './content.js';
import { enterpriseCities, enterpriseContacts } from './company.js';

const officialSource = 'https://alageum.com/ru/kontakty';
const searchSource = 'https://2gis.kz/search/Alageum';
// Site-specific factory listings are separate from the Alageum Sales directory.
const factoryListings = {
  ktz: { aliases: ['Alageum Electric', 'Kentau transformator zauyty'], listingSource: searchSource },
  aemz: { aliases: ['Alageum Electric'], listingSource: searchSource },
  utz: { aliases: ['Alageum Electric'], listingSource: 'https://2gis.kz/uralsk/firm/70000001025237296' },
  elmo: { colocated: 'По этому адресу в 2ГИС также указан Alageum Trade — торговая компания.', listingSource: searchSource },
  'batys-electric': { aliases: ['Актауский трансформаторный завод'], listingSource: 'https://2gis.kz/aktau/firm/70000001030328909', listedAddress: 'Промышленная зона 6, 65' },
};

export const salesOfficeLocations = offices.map(office => ({
  id: office.id,
  city: office.city,
  title: `Филиал ТОО Alageum Sales г. ${office.city}`,
  short: office.city,
  kind: 'office',
  contact: { ...office, label: 'Отдел продаж' },
  description: '',
  capabilities: [],
  href: office.mapHref,
}));

export const mapLocations = [
  ...manufacturers.map(item => {
    const listing = factoryListings[item.id] || {};
    return {
      ...item, ...listing, kind: 'enterprise', href: `/manufacturers/${item.id}`,
      contact: { ...enterpriseContacts[item.id], ...(listing.listedAddress ? { address: listing.listedAddress } : {}), contactSource: officialSource },
    };
  }),
  ...salesOfficeLocations,
];

export const mapContacts = Object.fromEntries(mapLocations.map(item => [item.id, item.contact]));
export const locationsInCity = (city = 'all') => mapLocations.filter(item => city === 'all' || item.contact.city === city);

const cityRegions = {
  aktau: 'Mangystau Region', uralsk: 'West Kazakhstan Region', petropavlovsk: 'North Kazakhstan Region',
  kentau: 'Turkistan Region', shymkent: 'Turkistan Region', almaty: 'Almaty Region',
};

// City-centre markers, not geocoded factory entrances. New centres: OSM/Nominatim.
export const mapCities = [
  ...enterpriseCities.map(city => ({ ...city, regionName: cityRegions[city.id] })),
  {"id": "astana", "title": "Астана", "regionName": "Akmola Region", "labelSide": "left", "lat": 51.1282804, "lon": 71.4304708, "source": "https://www.openstreetmap.org/relation/3087156"},
  {"id": "karaganda", "title": "Караганда", "regionName": "Karaganda Region", "labelSide": "below", "lat": 49.8421549, "lon": 73.1063206, "source": "https://www.openstreetmap.org/relation/3577787"},
  {"id": "oskemen", "title": "Усть-Каменогорск", "regionName": "East Kazakhstan Region", "labelSide": "left", "lat": 49.9484438, "lon": 82.6274791, "source": "https://www.openstreetmap.org/relation/10062283"},
  {"id": "pavlodar", "title": "Павлодар", "regionName": "Pavlodar Region", "labelSide": "right", "lat": 52.2857573, "lon": 76.9455035, "source": "https://www.openstreetmap.org/way/170089891"},
  {"id": "atyrau", "title": "Атырау", "regionName": "Atyrau Region", "labelSide": "below", "lat": 47.1067183, "lon": 51.9138976, "source": "https://www.openstreetmap.org/relation/9347854"},
  {"id": "aktobe", "title": "Актобе", "regionName": "Aktobe Region", "labelSide": "right", "lat": 50.2836938, "lon": 57.2298129, "source": "https://www.openstreetmap.org/relation/14210662"},
];
