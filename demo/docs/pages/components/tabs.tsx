import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="tabs"
      icon="panel-right"
      component="Tabs"
      others={['Tab']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.tabs.texts.withoutActiveStartsFirst'))}</li>
          <li>{t('docs.tabs.texts.keyboardArrowsSwitchTabs')}</li>
          <li>{rich(t('docs.tabs.texts.allPanelsStayMounted'))}</li>
          <li>{rich(t('docs.tabs.texts.orientationResponsiveStacksTabs'))}</li>
        </ul>
      }
    >
      <Example id="tabs/Basic" title={t('docs.tabs.sections.basic')} />
      <Example id="tabs/Variants" title={t('docs.tabs.sections.pillsSegmented')} />
    </ComponentPage>
  );
}
