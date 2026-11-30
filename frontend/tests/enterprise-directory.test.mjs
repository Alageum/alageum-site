import test from 'node:test';
import assert from 'node:assert/strict';
import {enterpriseDirectoryGroups, enterpriseDirectoryItems, directoryItemsForCategory, mappedDirectoryItems, directoryCities} from '../lib/public/enterprise-directory.js';
import {offices} from '../lib/public/content.js';
import {salesOfficeLocations} from '../lib/public/enterprise-map-locations.js';
test('requested groups contain 30 organizations and ten sales offices without duplicate identities', () => {
 assert.deepEqual(enterpriseDirectoryGroups.map(group => group.items.length), [2,15,10,2,1]);
 assert.equal(new Set(enterpriseDirectoryItems.map(item => item.id)).size,30);
 assert.equal(directoryItemsForCategory().length,30);
 const [shymkent] = mappedDirectoryItems('sales').filter(item => item.city === 'Шымкент');
 assert.equal(shymkent?.title, 'Филиал ТОО Alageum Sales г. Шымкент');
 assert.equal(shymkent.contact.tel, '+77710059077');
 assert.match(shymkent.contact.address, /1196/);
});
test('map and directory use the updated office contacts and the same 2GIS destinations', () => {
 for (const office of offices) {
  const location = salesOfficeLocations.find(item => item.id === office.id);
  assert.equal(location?.contact.address, office.address);
  assert.equal(location.contact.tel, office.tel);
  assert.equal(location.contact.email, office.email);
  assert.equal(location.href, office.mapHref);
  assert.deepEqual(mappedDirectoryItems('sales').find(item => item.id === office.id)?.contact, location.contact);
 }
});
test('filtered markers contain only the requested category and confirmed cities', () => {
 for(const group of enterpriseDirectoryGroups) {
  const items=mappedDirectoryItems(group.id);assert.ok(items.length);
  for(const item of items){assert.equal(item.category,group.id);assert.ok(directoryCities.some(city=>city.title===item.contact.city),item.id);}
 }
 for(const id of ['zshi','ker'])assert.ok(!mappedDirectoryItems().some(item=>item.id===id));
});

test('republican cities are excluded from neighbouring administrative regions', () => {
 const regionCities=directoryCities.filter(city=>city.regionName==='Turkistan Region').map(city=>city.title);
 const production=mappedDirectoryItems('production').filter(item=>regionCities.includes(item.contact.city));
 assert.deepEqual(production.map(item=>item.id).sort(),['ktz','nur-stroy']);
 assert.equal(directoryCities.find(city=>city.id==='shymkent').regionName,'Shymkent City');
 assert.equal(directoryCities.find(city=>city.id==='almaty').regionName,'Almaty City');
 assert.equal(directoryCities.find(city=>city.id==='astana').regionName,'Astana');
});

