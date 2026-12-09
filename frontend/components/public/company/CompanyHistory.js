import E from '@/components/locale/LocaleElement';
import {Section,Source} from '../story/Story';
import CorporatePhoto from '../CorporatePhoto';
import { editorialPhoto } from '@/lib/public/site-editor-media';
import { extraAwards } from '@/lib/public/award-data';
import AwardGallery from './AwardGallery';
import HistoryExplorer from '../story/HistoryExplorer';
const awardsSource='https://alageum.com/ru/kompaniya/dostizheniya';
export default function CompanyHistory({ history, awards }){
 const otherAwards = awards ? awards.filter(item => item.group === 'Другие награды') : extraAwards;
 return <>
 <Section id="history" title="История группы">
  <HistoryExplorer records={history} />
 </Section>
 <Section id="achievements" tone="paper" title="Награды предприятий и основателя">
  <AwardGallery records={awards} />
  <Source href={awardsSource} period="Награды Кентауского трансформаторного завода"/>
  {otherAwards.length > 0 && <div className="company-awards">{otherAwards.map(item => {
    const photo = editorialPhoto(item.photo, item.title);
    return <article key={item.slug}>
      {item.year && <span className="company-award-year">{item.year}</span>}
      {photo && <CorporatePhoto photo={photo} />}
      <E as="h3">{item.title}</E><E as="p">{item.description}</E>
    </article>;
  })}</div>}
 </Section>
 </>;
}
