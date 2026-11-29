import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="accordion"
      icon="list"
      component="Accordion"
      others={['AccordionItem']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.accordion.texts.defaultOpeningOneItem'))}</li>
          <li>{rich(t('docs.accordion.texts.defaultopenitemsSetsWhichOpen'))}</li>
          <li>{rich(t('docs.accordion.texts.titleButtonAriaExpanded'))}</li>
        </ul>
      }
    >
      <Example id="accordion/Basic" title={t('docs.accordion.sections.basic')} />
      <Example id="accordion/Variants" title={t('docs.accordion.sections.variants')} />
    </ComponentPage>
  );
}
