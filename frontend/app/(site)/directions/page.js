import E from '@/components/locale/LocaleElement';
import { Story, Hero, Section } from '@/components/public/story/Story';
import { editorialActivities } from '@/lib/public/site-editor-content';
import { loadSiteSection } from '@/lib/api/siteEditorServer';

export const metadata = { title: 'Направления деятельности' };

export default async function DirectionsPage({ params }) {
  const activityDirections = editorialActivities(await loadSiteSection('activities', (await params)?.locale));
  return (
    <Story name="directions">
      <Hero label="Направления" kicker={null} variant="wide" title="Направления деятельности" />
      <Section>
        <ul className="activity-directions-list">
          {activityDirections.map(({ id, title, description }) => <E as="li" key={id} id={id}>
            <E>{title}</E>{description && <E as="p">{description}</E>}
          </E>)}
        </ul>
      </Section>
    </Story>
  );
}
