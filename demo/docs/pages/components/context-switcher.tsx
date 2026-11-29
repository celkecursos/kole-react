import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="contextSwitcher"
      icon="building-2"
      component="ContextSwitcher"
      types={['ContextOption']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.contextSwitcher.texts.appshellPassContextSits'))}</li>
          <li>{rich(t('docs.contextSwitcher.texts.selectorOnlyReportsOnchange'))}</li>
          <li>{t('docs.contextSwitcher.texts.demoUsesSelectorSwitch')}</li>
        </ul>
      }
    >
      <Example id="context-switcher/Basic" title={t('docs.contextSwitcher.sections.personalCompanies')} />
    </ComponentPage>
  );
}
