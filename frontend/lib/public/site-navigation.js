import { corporateProfileHref } from './content.js';
import {catalogEquipmentGroups, catalogDirectionById, catalogDirectionHref} from './catalog-directions.js';
import {industries} from './industries.js';
import {companyMenuLinks} from './company-architecture.js';

const enterpriseLinks = [
 ['АТ', '/manufacturers/asia-trafo', 'Asia Trafo'],
 ['КТЗ', '/manufacturers/ktz', 'Кентауский трансформаторный завод'],
 ['АЭМЗ', '/manufacturers/aemz', 'Алматинский электромеханический завод'],
 ['Batys Electric', '/manufacturers/batys-electric', 'Подстанции в бетонном корпусе'],
 ['Ural Electric', '/manufacturers/ural-electric', 'Распределительное оборудование'],
 ['УТЗ', '/manufacturers/utz', 'Уральский трансформаторный завод'],
 ['ПЭТЗ', '/manufacturers/petz', 'Петропавловский электротехнический завод'],
 ['Электромонтаж', '/manufacturers/elmo', 'Проектирование и строительство'],
 ['ПромЭнерго', '/manufacturers/promenergo', 'Проектный институт'],
 ['Энергия', '/manufacturers/energia', 'Научно-проектный партнёр'],
];
export const catalogMenuGroups = catalogEquipmentGroups.map(({ label, items }) => ({
  label,
  links: items.map(item => [item.label ?? catalogDirectionById(item.id).title, catalogDirectionHref(item.id)]),
}));

// Keep the route tuples intact: nested equipment and translated links still use
// the same shared renderer as the mobile navigation.
export function groupSectionMenuLinks(section) {
  const links = section.links;
  if (section.href === '/industries') return [
    { label: 'Энергетика', links: [links[0], links[6]] },
    { label: 'Промышленность', links: links.slice(1, 3) },
    { label: 'Строительство и транспорт', links: links.slice(3, 5) },
    { label: links[5][0], links: links.slice(5, 6) },
  ];
  if (section.href === '/manufacturers') return [
    { label: 'Трансформаторы', links: links.filter((_, i) => [0, 1, 5, 6].includes(i)) },
    { label: 'Распределительное оборудование', links: links.filter((_, i) => [2, 3, 4].includes(i)) },
    { label: 'Проектирование и строительство', links: links.filter((_, i) => i >= 7) },
  ];
  if (section.href === '/company') return [
    { label: 'О компании', links: links.slice(0, 3) },
    { label: 'Новости', links: links.slice(3, 4) },
    { label: 'Документы', links: links.slice(4, 5) },
    { label: 'Социальная ответственность', links: links.slice(5, 6) },
    { label: 'Карьера', links: links.slice(6, 7) },
    { label: 'Контакты', links: links.slice(7) },
  ];
  return links.map(link => ({ label: link[0], links: [link] }));
}

export const siteNavigation = [
 {href:'/company',label:'О компании',title:'Alageum Electric',note:'История, руководство, новости и контакты компании.',links:companyMenuLinks,resources:[['Корпоративный профиль (PDF)',corporateProfileHref]]},
 {href:'/directions',label:'Направления',title:'Направления деятельности',links:[]},
 {href:'/manufacturers',label:'Предприятия',title:'Заводы и проектные организации',note:'Продукция, компетенции и контакты. Статус проектных партнёров указан в их профилях.',links:enterpriseLinks},
 {href:'/catalog/directions',label:'Каталог',title:'Разделы оборудования',links:catalogMenuGroups.map(({ label, links }) => (
   links.length === 1 ? links[0] : [label, links[0][1], null, links]
 ))},
 {href:'/industries',label:'Отрасли',title:'Отрасли применения',note:'Задачи электроснабжения, оборудование и проекты для вашего объекта.',links:industries.map(item=>[item.title,item.href]),resources:[['Все проекты','/projects']]},
 {href:'/investors',label:'Инвесторам',title:'Инвесторам',note:'Показатели группы и контакт для делового обращения.',links:[],hidden:true},
 {href:'/documents',label:'Проектировщикам',title:'Документы и каталоги',links:[]},
 {href:'/contacts',label:'Контакты',title:'Контакты',links:[]},
].filter(section => !section.hidden);
export {enterpriseLinks};
