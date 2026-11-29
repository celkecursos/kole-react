import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="collapsible"
      icon="chevron-down"
      component="Collapsible"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.collapsible.texts.connectButtonContentAria'))}</li>
          <li>{rich(t('docs.collapsible.texts.whenClosedContentInert'))}</li>
          <li>{rich(t('docs.collapsible.texts.severalSectionsTitlesAccordion'))}</li>
        </ul>
      }
    >
      <Example id="collapsible/Basic" title={t('docs.collapsible.sections.button')} />
    </ComponentPage>
  );
}
