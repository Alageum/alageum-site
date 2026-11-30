import { additionalProjects, existingProjectDetails } from './project-cases.js';

export const checkedAt = '2026-09-30';
export const manufacturers = [
 { id: 'ktz', short: 'КТЗ', title: 'Кентауский трансформаторный завод', legal: 'АО «Кентауский трансформаторный завод»', city: 'Кентау', description: 'Трансформаторное оборудование для энергетики, промышленности, транспорта и городской инфраструктуры.', capabilities: ['Масляные трансформаторы', 'Сухие трансформаторы', 'Измерительные трансформаторы', 'Разъединители'], source: 'https://alageum.com/ru/predpriyatiya/ao-ktz', catalogQuery: 'КТЗ' },
 { id: 'asia-trafo', short: 'AT', title: 'Asia Trafo', legal: 'ТОО «Asia Trafo»', city: 'Шымкент', description: 'Масляные силовые трансформаторы, автотрансформаторы и реакторы классов 110, 220 и 500 кВ, мощностью до 500 МВА.', capabilities: ['Силовые трансформаторы', 'Автотрансформаторы', 'Реакторы'], source: 'https://alageum.com/ru/predpriyatiya/too-asia-trafo', catalogQuery: null },
 { id: 'aemz', short: 'АЭМЗ', title: 'Алматинский электромеханический завод', legal: 'ТОО «Алматинский электромеханический завод»', city: 'Алматы', description: 'Производство электротехнического оборудования класса 0,4–35 кВ. Завод основан в 1959 году и входит в группу с 1999 года.', capabilities: ['Подстанции', 'Распределительные устройства', 'Камеры КСО', 'Шкафные конструкции'], source: 'https://alageum.com/ru/predpriyatiya/too-aemz', catalogQuery: 'АЭМЗ' },
 { id: 'utz', short: 'УТЗ', title: 'Уральский трансформаторный завод', legal: 'ТОО «Уральский трансформаторный завод»', city: 'Уральск', description: 'Масляные и сухие трансформаторы, комплектные подстанции, распределительные устройства и низковольтное оборудование.', capabilities: ['Трансформаторы 6–20 кВ', 'Подстанции', 'КСО / КРУ / КРУН', 'Модульные здания'], source: 'https://alageum.com/ru/predpriyatiya/too-utz', catalogQuery: 'УТЗ' },
 { id: 'petz', short: 'ПЭТЗ', title: 'Петропавловский электротехнический завод', legal: 'ТОО «Петропавловский электротехнический завод»', city: 'Петропавловск', description: 'Завод открыт в 2021 году. Производит электротехническое оборудование класса 6–10 кВ.', capabilities: ['Электротехническая продукция', 'Трансформаторное оборудование'], source: 'https://alageum.com/ru/predpriyatiya/too-petropavlovskij-elektrotekhnicheskij-zavod', catalogQuery: 'ПЭТЗ' },
 { id: 'elmo', short: 'ЭЛМО', title: 'Электромонтаж', legal: 'АО «Электромонтаж»', city: 'Казахстан', description: 'Инженерно-строительное направление группы: монтаж, пусконаладка, подстанции и линии электропередачи, кабеленесущие системы и цинкование.', capabilities: ['Монтаж', 'Пусконаладка', 'Энергетическое строительство'], source: 'https://alageum.com/ru/predpriyatiya/too-elektromontazh', catalogQuery: null },
 { id:'batys-electric', short:'БЭ', title:'Батыс Электрик', legal:'ТОО «Батыс Электрик»', city:'Актау', description:'Комплектные подстанции в бетонном корпусе и щитовое оборудование. Производство запущено в 2018 году.', capabilities:['Подстанции в бетонной оболочке','Щитовое оборудование'], source:'https://alageum.com/ru/predpriyatiya/too-aktauskij-transformatornyj-zavod', catalogQuery:null },
 { id:'ural-electric', short:'UE', title:'Ural Electric', legal:'Ural Electric', city:'Уральск', description:'Предприятие основано в 2016 году. Выпускает распределительное и щитовое оборудование класса 0,4–20 кВ, а также эмалированный провод.', capabilities:['Распределительное оборудование','Щитовые конструкции','Эмалированный провод'], source:'https://alageum.com/ru/predpriyatiya/ural-electric', catalogQuery:null },
];
export const manufacturerById = (id) => manufacturers.find((item) => item.id === id);
const originalProjects = [
 { id: 'petropavlovsk', title: 'Подстанция для больницы и СЭЗ Qyzyljar', location: 'Петропавловск', label: 'В реализации · новость от 17.08.2026', voltage: '110/10 кВ', description: 'Подстанция строится для областной многопрофильной больницы и объектов СЭЗ Qyzyljar. Alageum — генеральный подрядчик.', note: 'Завершение по плану — конец 2026 года. Ввод в эксплуатацию не подтверждён.', source: 'https://alageum.com/ru/novosti/alageum-obespechit-energiej-novye-obekty-petropavlovska', sourceLabel: 'Новость ALAGEUM Electric' },
 { id: 'nur-esil', title: 'Подстанция «Нур-Есил»', location: 'Референс Asia Trafo', label: 'Поставка · референс-лист 2019–2023', voltage: '110/35/11 кВ', description: 'Поставка Asia Trafo для подстанции «Нур-Есил» 110/35/11 кВ.', note: 'В референс-листе указан состав поставки. Строительные работы в нём не описаны.', source: 'https://asiatrafo.kz/images/referent.pdf', sourceLabel: 'Референс-лист Asia Trafo · PDF' },
 { id: 'yassy', title: 'Подстанция «Яссы»', location: 'Туркестан', label: 'Поставка · референс-лист 2019–2023', voltage: '2 × 40 000 кВА', description: 'Трансформаторное оборудование Asia Trafo для подстанции «Яссы» в Туркестане.', note: 'Референс-лист описывает поставку трансформаторов. Дата ввода и строительные работы не указаны.', source: 'https://asiatrafo.kz/images/referent.pdf', sourceLabel: 'Референс-лист Asia Trafo · PDF' },
 { id: 'nura', title: 'Подстанция «Нура»', location: 'Заказчик оборудования: KEGOC', label: 'Поставка · референс-лист 2019–2023', voltage: '500/220/10 кВ', description: 'Автотрансформаторы Asia Trafo для подстанции «Нура» 500/220/10 кВ.', note: 'Параметры относятся к этой поставке. Исполнение для нового заказа согласуют по проекту.', source: 'https://asiatrafo.kz/images/referent.pdf', sourceLabel: 'Референс-лист Asia Trafo · PDF' },
];
export const projects = [...originalProjects.map(project => ({ ...project, ...existingProjectDetails[project.id] })), ...additionalProjects];
export const projectById = (id) => projects.find((item) => item.id === id);
export const corporateProfileHref = '/documents/alageum-group-2024.pdf';
export const documents = [
 { title: 'Каталог группы компаний', format: 'PDF', period: '2024 · русский язык · 36 страниц', description: 'Состав группы, предприятия и основные направления работы.', href: corporateProfileHref },
 { title: 'Референс-лист Asia Trafo', format: 'PDF', period: '2019–2023 · 3 страницы', description: 'Поставки трансформаторного оборудования Asia Trafo за 2019–2023 годы.', href: '/documents/asia-trafo-references-2019-2023.pdf' },
 { title: 'Трансформаторы: технический каталог', format: 'WEB', period: 'Веб-каталог', description: 'Масляные, сухие и измерительные трансформаторы. Технические таблицы доступны на страницах серий.', href: '/catalog?category=transformers' },
 { title: 'Подстанции и распределительное оборудование', format: 'WEB', period: 'Веб-каталог', description: 'Шкафные конструкции, подстанции, высоковольтное и низковольтное оборудование.', href: '/catalog?category=substations' },
];
export const offices = [
  { id: 'sales-0', city: 'Астана', address: 'ул. Сарайшык, 11', phone: '+7 771 005 64 00', email: 'astana@alageum.com' },
  { id: 'sales-1', city: 'Алматы', address: 'ул. Гагарина, 206Б, 1 этаж', phone: '+7 771 005 01 18', email: 'almaty@alageum.com' },
  { id: 'sales-2', city: 'Караганда', address: 'пр. Бухар-Жырау, 92/2, бизнес-центр «Apart Hotel 92/2», офисы 310 и 311', phone: '+7 701 054 27 10', email: 'karaganda@alageum.com' },
  { id: 'sales-3', city: 'Усть-Каменогорск', address: 'ул. Горького, 50А, офисы 206–207', phone: '+7 771 005 02 21', email: 'oskemen@alageum.com' },
  { id: 'sales-4', city: 'Павлодар', address: 'Восточный промрайон, ул. Циолковского, 272', phone: '+7 771 758 78 74', email: 'pavlodar@alageum.com' },
  { id: 'sales-5', city: 'Актау', address: 'Промзона 6, здание 65, база (офис) АСМУ АО «ЭЛМО»', phone: '+7 771 001 55 05', email: 'p.matzhanova@alageum.com' },
  { id: 'sales-6', city: 'Уральск', address: 'ул. Есенжанова, 42/6 Н1', phone: '+7 771 758 13 50', email: 'info.uralsk@alageum.com' },
  { id: 'sales-7', city: 'Актобе', address: 'пр. 312 Стрелковой дивизии, 44а', phone: '+7 771 001 77 79', email: 'aktobe@alageum.com' },
  { id: 'sales-8', city: 'Атырау', address: 'ул. Атамбаева, 27, 2 этаж', phone: '+7 771 758 12 92', email: 'atyrau@alageum.com' },
  { id: 'sales-9', city: 'Шымкент', address: 'Каратауский р-н, ж. м. Тассай, здание 1196', phone: '+7 771 005 90 77', email: 'info.shymkent@alageum.com' },
].map(office => ({
  ...office,
  tel: office.phone.replaceAll(' ', ''),
  mapHref: `https://2gis.kz/search/${encodeURIComponent(`${office.city}, ${office.address}`)}`,
}));
