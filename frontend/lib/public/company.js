// Corporate content reviewed against the official pages on 2026-10-01.
// Office addresses and city markers are deliberately separate: a city marker is
// never presented as a factory entrance, delivery address or routing coordinate.
export const companySource = 'https://alageum.com/ru/kompaniya/o-nas';
export const contactSource = 'https://alageum.com/ru/kontakty';
export const companyHistory = [
  { year: '1997', title: 'Начало Alageum Electric', events: ['Основатель группы Сайдулла Кожабаев приобрёл контрольный пакет акций Кентауского трансформаторного завода.'], href: '/manufacturers/ktz' },
  { year: '1999', title: 'АЭМЗ входит в состав группы', events: ['Алматинский электромеханический завод был реорганизован и вошёл в холдинг Alageum Electric. Завод работает с 1959 года.'], href: '/manufacturers/aemz' },
  { year: '2006', title: 'Создание управляющей компании', events: ['Создана управляющая компания холдинга Alageum Electric.'] },
  { year: '2009', title: 'Запуск производства трансформаторов 35 и 110 кВ', events: ['Кентауский трансформаторный завод первым в Казахстане освоил выпуск силовых трансформаторов напряжением 35 и 110 кВ и массой до 125 тонн.'] },
  { year: '2011', title: '«Электромонтаж» входит в группу', events: ['Группа выкупила АО «Электромонтаж», которое находилось в состоянии банкротства. С 2012 по 2023 год объём оказываемых услуг вырос в десятки раз.'], href: '/manufacturers/elmo' },
  { year: '2012', title: 'Открытие политехнического колледжа', events: ['Группа открыла Кентауский политехнический колледж для подготовки кадров. Дуальная система обучения совмещает занятия в колледже с практикой.'] },
  { year: '2013–2014', title: 'Новые предприятия и проектный институт', events: ['В этот период группа развивала новые предприятия, в том числе проектный институт «ПромЭнерго» и ТОО «Alageum Electric».'], href: '/manufacturers/promenergo' },
  { year: '2014', title: 'Развитие производства в Уральске и Кентау', events: ['Реализован проект Уральского трансформаторного завода. По данным корпоративной хронологии, 95% продукции завода поставляется в страны СНГ.', 'Кентауский трансформаторный завод освоил самостоятельный выпуск необходимых деталей и узлов и получил статус импортонезависимого производства.'], href: '/manufacturers/utz' },
  { year: '2016', title: 'Приобретение проектного института «Энергия»', events: ['Группа выкупила проектный институт «Энергия» у ABB. Институт перешёл под управление казахстанской компании.'], href: '/manufacturers/energia' },
  { year: '2018', title: 'Запуск производства в Актау', events: ['Кентауский трансформаторный завод построил и запустил филиал в Актау, ориентированный на рынки стран Персидского залива.'] },
  { year: '2019', title: 'Запуск Asia Trafo в Шымкенте', events: ['В Шымкенте запустили Asia Trafo. Завод выпускает мощные трансформаторы и реакторы, в том числе оборудование массой более 480 тонн.'], href: '/manufacturers/asia-trafo' },
  { year: '2021', title: 'Открытие электротехнического завода в Петропавловске', events: ['В Петропавловске запустили завод электротехнической продукции. По данным корпоративной хронологии, 97% продукции завода поставляется в страны СНГ и Восточной Европы.'], href: '/manufacturers/petz' },
  { year: '2022', title: 'Запуск производства панельных радиаторов', events: ['В Уральске на площадке Уральского трансформаторного завода запустили завод панельных радиаторов.'] },
  { year: '2024–2026', title: 'Строительство Voltrex и Шымкентского электротехнического завода', events: ['Группа ведёт строительство завода смазочных материалов Voltrex и Шымкентского электротехнического завода.'] },
  { year: '2027–2030', title: 'Планы по созданию индустриальной зоны', events: ['Группа планирует построить индустриальную зону Alageum Electric industrial city на территории СЭЗ «Alatau».'], planned: true },
];
export const projectStages = [
  { number: '01', title: 'Проектируем', text: 'Готовим проекты энергообъектов. В Asia Trafo конструкторы разрабатывают трёхмерные модели трансформаторов.', href: '/solutions', source: 'https://alageum.com/ru/predpriyatiya/too-asia-trafo' },
  { number: '02', title: 'Производим', text: 'АЭМЗ за полтора месяца изготовил подстанцию 2500 кВА для легкоатлетического комплекса «Qazaqstan» в Астане.', href: '/manufacturers/aemz', source: 'https://alageum.com/ru/novosti/odin-iz-uspeshno-realizovannykh-nashej-komandoj-proektov-komplektnaya-podstantsiya-moshchnostyu-2500-kva-dlya-legkoatleticheskogo-kompleksa-v-gorode-nur-sultan', period: 'Публикация: 13.04.2021' },
  { number: '03', title: 'Строим и запускаем', text: 'В Петропавловске группа строит подстанцию 110/10 кВ для областной больницы и объектов СЭЗ Qyzyljar.', href: '/projects/petropavlovsk', source: 'https://alageum.com/ru/novosti/alageum-obespechit-energiej-novye-obekty-petropavlovska', period: 'Публикация: 17.08.2026' },
  { number: '04', title: 'Обслуживаем', text: 'Гарантийное и техническое обслуживание оборудования. По вопросам эксплуатации свяжитесь с предприятием-изготовителем.', href: '/contacts', source: companySource },
];
export const enterpriseContacts = {
  'batys-electric': { city:'Актау', address:'Точный адрес предприятия необходимо уточнить', phone:'+7 771 005 22 22', tel:'+77710052222', email:'sales@alageum.com', label:'Единый отдел продаж — направит запрос предприятию' },
  'ural-electric': { city:'Уральск', address:'Точный адрес предприятия необходимо уточнить', phone:'+7 771 005 22 22', tel:'+77710052222', email:'sales@alageum.com', label:'Единый отдел продаж — направит запрос предприятию' },
  ktz: { city: 'Кентау', address: 'ул. И. Кожабаева, 2', phone: '+7 771 005 40 30', tel: '+77710054030', email: 'ktz@alageum.com', label: 'Отдел продаж · почта приёмной' },
  'asia-trafo': { city: 'Шымкент', address: 'Каратауский р-н, ж. м. Тассай, здание 1196', phone: '+7 7252 92 18 40', tel: '+77252921840', extension: 'доб. 208', email: 'asia.trafo@alageum.com', label: 'Отдел продаж · почта приёмной' },
  aemz: { city: 'Алматы', address: 'ул. Земнухова, 9а · отдел продаж', phone: '+7 771 005 19 04', tel: '+77710051904', email: 'ok@alageum.com', label: 'Отдел продаж' },
  utz: { city: 'Уральск', address: 'ул. Есенжанова, 42/6Н1', phone: '+7 771 005 20 15', tel: '+77710052015', email: 'sales@uraltrafo.kz', label: 'Отдел продаж' },
  petz: { city: 'Петропавловск', address: 'ул. Парковая, 57В', phone: '+7 771 001 99 10', tel: '+77710019910', email: 'sales@petzsko.kz', label: 'Отдел продаж' },
  elmo: { city: 'Алматы', address: 'ул. Утеген Батыра, 7/1', phone: '+7 727 345 03 45', tel: '+77273450345', email: 'info.elmo@alageum.com', label: 'Общий контакт предприятия' },
};
// GeoNames city centres, not enterprise coordinates. CC BY 4.0 attribution is
// shown beside the map. See docs/company-pages-sources.md for exact sources.
export const enterpriseCities = [
  { id:'aktau', title:'Актау', lat:43.6525, lon:51.1575, source:'https://www.geonames.org/search.html?q=Aktau&country=KZ', labelSide:'right' },
  { id: 'uralsk', title: 'Уральск', lat: 51.24601485, lon: 51.42557596, source: 'https://www.geonames.org/search.html?q=Oral%2F', labelSide: 'right' },
  { id: 'petropavlovsk', title: 'Петропавловск', lat: 54.87343494, lon: 69.15064943, source: 'https://www.geonames.org/search.html?country=KZ', labelSide: 'right' },
  { id: 'kentau', title: 'Кентау', lat: 43.51672, lon: 68.50463, source: 'https://www.geonames.org/1522751/kentau.html', labelSide: 'right' },
  { id: 'shymkent', title: 'Шымкент', lat: 42.31, lon: 69.6, source: 'https://www.geonames.org/KZ/largest-cities-in-kazakhstan.html', labelSide: 'below' },
  { id: 'almaty', title: 'Алматы', lat: 43.25248866, lon: 76.911499, source: 'https://www.geonames.org/advanced-search.html?q=Almaty%2CKazakhstan', labelSide: 'right' },
];
export function cityPoint({ lon, lat }) {
  return { x: (lon - 45) / 44 * 820, y: (57 - lat) / 18 * 460 };
}
export function enterprisesInCity(manufacturers, city = 'all') {
  return manufacturers.filter(item => city === 'all' || enterpriseContacts[item.id]?.city === city);
}
