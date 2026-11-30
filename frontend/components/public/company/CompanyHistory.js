import E from '@/components/locale/LocaleElement';
import {Section,Source,Jump} from '../story/Story';
import AwardGallery from './AwardGallery';
import HistoryExplorer from '../story/HistoryExplorer';
const awardsSource='https://alageum.com/ru/kompaniya/dostizheniya';
export default function CompanyHistory(){return <>
 <Section id="history" title="История группы">
  <HistoryExplorer />
 </Section>
 <Section id="achievements" tone="paper" title="Награды предприятий и основателя">
  <AwardGallery />
  <Source href={awardsSource} period="Награды Кентауского трансформаторного завода"/>
  <div className="company-awards">{[['2016','«Ұлы дала елі»','6 декабря КТЗ получил право использовать национальный бренд «Ұлы дала елі».'],['2016','«Парыз»','КТЗ отмечен в конкурсе социальной ответственности бизнеса.']].map(([year,title,text])=><article key={title}><span className="company-award-year">{year}</span><E as="h3">{title}</E><E as="p">{text}</E></article>)}</div>
  <div className="company-personal-award"><E as="h3">«Парасат» · 2013</E><E as="p">В декабре 2013 года Сайдулла Кожабаев награждён орденом «Парасат» за вклад в социально-экономическое развитие страны.</E><Source href={awardsSource}/><Jump href="/documents">Документы на оборудование</Jump></div>
 </Section>
 </>;}
