import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="periodNavigator"
      icon="calendar-range"
      component="PeriodNavigator"
      types={['Period', 'PeriodShortcut']}
      importValue={['periodOf', 'type Period']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.periodNavigator.texts.periodAaaaMmDd'))}</li>
          <li>{rich(t('docs.periodNavigator.texts.utilitiesPeriodofMesTrimestre'))}</li>
          <li>{rich(t('docs.periodNavigator.texts.shortcutsReplacesPanelsList'))}</li>
        </ul>
      }
    >
      <Example id="period-navigator/Basic" title={t('docs.periodNavigator.sections.monthMonthShortcutsRange')} />
    </ComponentPage>
  );
}
